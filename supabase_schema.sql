-- ===========================================
-- PillPal Supabase Database Schema
-- ===========================================

-- Enable Row Level Security (RLS) for all tables
-- This ensures users can only access their own data

-- ===========================================
-- 1. PROFILES TABLE (extends Supabase Auth)
-- ===========================================
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    full_name TEXT,
    phone TEXT,
    avatar_url TEXT,
    notifications_enabled BOOLEAN DEFAULT true,
    sound_enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only view and edit their own profile
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
    FOR INSERT WITH CHECK (auth.uid() = id);


-- ===========================================
-- 2. FAMILY PROFILES TABLE
-- ===========================================
CREATE TABLE family_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    relationship TEXT,
    is_active BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE family_profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only access their own family profiles
CREATE POLICY "Users can manage own family profiles" ON family_profiles
    FOR ALL USING (auth.uid() = user_id);


-- ===========================================
-- 3. MEDICATIONS TABLE
-- ===========================================
CREATE TABLE medications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    family_profile_id UUID REFERENCES family_profiles(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    dosage TEXT NOT NULL,
    form TEXT NOT NULL, -- 'Tablet', 'Capsule', 'Syrup', etc.
    notes TEXT,
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date DATE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE medications ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only manage their own medications
CREATE POLICY "Users can manage own medications" ON medications
    FOR ALL USING (auth.uid() = user_id);


-- ===========================================
-- 4. MEDICATION SCHEDULES TABLE
-- (For multiple times per day)
-- ===========================================
CREATE TABLE medication_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    medication_id UUID REFERENCES medications(id) ON DELETE CASCADE NOT NULL,
    time TIME NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE medication_schedules ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only access schedules for their medications
CREATE POLICY "Users can manage own medication schedules" ON medication_schedules
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM medications 
            WHERE medications.id = medication_schedules.medication_id 
            AND medications.user_id = auth.uid()
        )
    );


-- ===========================================
-- 5. MEDICATION LOGS TABLE (History/Tracking)
-- ===========================================
CREATE TABLE medication_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    medication_id UUID REFERENCES medications(id) ON DELETE CASCADE NOT NULL,
    schedule_id UUID REFERENCES medication_schedules(id) ON DELETE SET NULL,
    scheduled_time TIME NOT NULL,
    scheduled_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status TEXT NOT NULL CHECK (status IN ('taken', 'skipped', 'missed', 'pending')),
    taken_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE medication_logs ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only access logs for their medications
CREATE POLICY "Users can manage own medication logs" ON medication_logs
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM medications 
            WHERE medications.id = medication_logs.medication_id 
            AND medications.user_id = auth.uid()
        )
    );


-- ===========================================
-- 6. INDEXES FOR PERFORMANCE
-- ===========================================
CREATE INDEX idx_family_profiles_user_id ON family_profiles(user_id);
CREATE INDEX idx_medications_user_id ON medications(user_id);
CREATE INDEX idx_medications_family_profile ON medications(family_profile_id);
CREATE INDEX idx_medication_schedules_medication ON medication_schedules(medication_id);
CREATE INDEX idx_medication_logs_medication ON medication_logs(medication_id);
CREATE INDEX idx_medication_logs_date ON medication_logs(scheduled_date);
CREATE INDEX idx_medication_logs_status ON medication_logs(status);


-- ===========================================
-- 7. HELPER FUNCTIONS
-- ===========================================

-- Function to automatically create a profile when a user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'User')
    );
    
    -- Also create default "Self" family profile
    INSERT INTO public.family_profiles (user_id, name, relationship, is_active)
    VALUES (NEW.id, 'Self', 'Self', true);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call the function on user signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ===========================================
-- 8. VIEWS FOR EASY QUERYING
-- ===========================================

-- View: Today's medications with status
CREATE OR REPLACE VIEW today_medications AS
SELECT 
    m.id as medication_id,
    m.name,
    m.dosage,
    m.form,
    ms.time as scheduled_time,
    fp.name as profile_name,
    COALESCE(ml.status, 'pending') as status,
    ml.taken_at
FROM medications m
JOIN medication_schedules ms ON m.id = ms.medication_id
LEFT JOIN family_profiles fp ON m.family_profile_id = fp.id
LEFT JOIN medication_logs ml ON m.id = ml.medication_id 
    AND ml.scheduled_date = CURRENT_DATE 
    AND ml.scheduled_time = ms.time
WHERE m.is_active = true
    AND m.start_date <= CURRENT_DATE
    AND (m.end_date IS NULL OR m.end_date >= CURRENT_DATE);


-- ===========================================
-- 9. SAMPLE QUERIES FOR REFERENCE
-- ===========================================

-- Get all medications for current user
-- SELECT * FROM medications WHERE user_id = auth.uid();

-- Get today's schedule
-- SELECT * FROM today_medications;

-- Get adherence stats for last 7 days
-- SELECT 
--     status,
--     COUNT(*) as count
-- FROM medication_logs
-- WHERE scheduled_date >= CURRENT_DATE - INTERVAL '7 days'
-- GROUP BY status;

-- Mark medication as taken
-- INSERT INTO medication_logs (medication_id, scheduled_time, scheduled_date, status, taken_at)
-- VALUES ('medication-uuid', '08:00', CURRENT_DATE, 'taken', NOW());
