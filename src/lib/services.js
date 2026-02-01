import { supabase } from './supabase';

// ================================
// PROFILE SERVICES
// ================================

export const profileService = {
    // Get current user's profile
    async getProfile() {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return null;

        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

        if (error) throw error;
        return data;
    },

    // Update profile
    async updateProfile(updates) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');

        const { data, error } = await supabase
            .from('profiles')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('id', user.id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },
};

// ================================
// FAMILY PROFILES SERVICES
// ================================

export const familyProfileService = {
    // Get all family profiles
    async getProfiles() {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return [];

        const { data, error } = await supabase
            .from('family_profiles')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: true });

        if (error) throw error;
        return data || [];
    },

    // Add new family profile
    async addProfile(profile) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');

        const { data, error } = await supabase
            .from('family_profiles')
            .insert({
                user_id: user.id,
                name: profile.name,
                relationship: profile.relationship || null,
                is_active: false,
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    // Set active profile (pass null for 'Self'/Main User)
    async setActiveProfile(profileId) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');

        // First, deactivate all profiles
        await supabase
            .from('family_profiles')
            .update({ is_active: false })
            .eq('user_id', user.id);

        // If a specific profile is selected, activate it
        if (profileId) {
            const { data, error } = await supabase
                .from('family_profiles')
                .update({ is_active: true })
                .eq('id', profileId)
                .select()
                .single();

            if (error) throw error;
            return data;
        }

        return null; // 'Self' selected
    },

    // Delete family profile
    async deleteProfile(profileId) {
        const { error } = await supabase
            .from('family_profiles')
            .delete()
            .eq('id', profileId);

        if (error) throw error;
    },
};

// ================================
// MEDICATION SERVICES
// ================================

export const medicationService = {
    // Get all medications for current user
    async getMedications() {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return [];

        const { data, error } = await supabase
            .from('medications')
            .select(`
                *,
                family_profiles (name),
                medication_schedules (id, time)
            `)
            .eq('user_id', user.id)
            .eq('is_active', true)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
    },

    // Add new medication
    async addMedication(medication) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');

        // Insert medication
        const { data: medData, error: medError } = await supabase
            .from('medications')
            .upsert({
                id: medication.id || undefined, // Use client-generated ID if provided
                user_id: user.id,
                family_profile_id: medication.family_profile_id || null,
                name: medication.name,
                dosage: medication.dosage,
                form: medication.form,
                notes: medication.notes || null,
                start_date: medication.start_date || new Date().toISOString().split('T')[0],
                end_date: medication.end_date || null,
            })
            .select()
            .single();

        if (medError) throw medError;

        // Insert schedules (times)
        if (medication.times && medication.times.length > 0) {
            const schedules = medication.times.map(time => ({
                medication_id: medData.id,
                time: time,
            }));

            const { error: schedError } = await supabase
                .from('medication_schedules')
                .insert(schedules);

            if (schedError) throw schedError;
        }

        return medData;
    },

    // Stop/deactivate medication
    async stopMedication(medicationId) {
        const { error } = await supabase
            .from('medications')
            .update({ is_active: false, updated_at: new Date().toISOString() })
            .eq('id', medicationId);

        if (error) throw error;
    },

    // Delete medication permanently
    async deleteMedication(medicationId) {
        const { error } = await supabase
            .from('medications')
            .delete()
            .eq('id', medicationId);

        if (error) throw error;
    },
};

// ================================
// MEDICATION LOG SERVICES
// ================================

export const medicationLogService = {
    // Get today's logs
    async getTodayLogs() {
        const today = new Date().toISOString().split('T')[0];

        const { data, error } = await supabase
            .from('medication_logs')
            .select(`
                *,
                medications (name, dosage, form)
            `)
            .eq('scheduled_date', today);

        if (error) throw error;
        return data || [];
    },

    // Mark medication as taken
    async markAsTaken(medicationId, scheduledTime) {
        const today = new Date().toISOString().split('T')[0];

        const { data, error } = await supabase
            .from('medication_logs')
            .upsert({
                medication_id: medicationId,
                scheduled_time: scheduledTime,
                scheduled_date: today,
                status: 'taken',
                taken_at: new Date().toISOString(),
            }, {
                onConflict: 'medication_id,scheduled_date,scheduled_time'
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    // Mark medication as skipped
    async markAsSkipped(medicationId, scheduledTime) {
        const today = new Date().toISOString().split('T')[0];

        const { data, error } = await supabase
            .from('medication_logs')
            .upsert({
                medication_id: medicationId,
                scheduled_time: scheduledTime,
                scheduled_date: today,
                status: 'skipped',
                taken_at: null,
            }, {
                onConflict: 'medication_id,scheduled_date,scheduled_time'
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    // Get history (last N days)
    async getHistory(days = 7) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const { data, error } = await supabase
            .from('medication_logs')
            .select(`
                *,
                medications (name, dosage)
            `)
            .gte('scheduled_date', startDate.toISOString().split('T')[0])
            .order('scheduled_date', { ascending: false })
            .order('scheduled_time', { ascending: false });

        if (error) throw error;
        return data || [];
    },

    // Get adherence stats
    async getStats(days = 7, profileId = null) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { adherence: 0, taken: 0, missed: 0, streak: 0 };

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        // Fetch logs with specific profile filtering
        // We use inner join on medications to filter by family_profile_id
        let query = supabase
            .from('medication_logs')
            .select(`
                status,
                scheduled_date,
                medications!inner(family_profile_id)
            `)
            .gte('scheduled_date', startDate.toISOString().split('T')[0]);

        if (profileId) {
            query = query.eq('medications.family_profile_id', profileId);
        } else {
            // For 'Self', filter where family_profile_id is NULL
            query = query.is('medications.family_profile_id', null);
        }

        const { data, error } = await query;
        if (error) throw error;

        // Calculate basic stats
        const stats = {
            taken: 0,
            skipped: 0,
            missed: 0,
            total: data?.length || 0,
            streak: 0,
        };

        data?.forEach(log => {
            if (log.status === 'taken') stats.taken++;
            else if (log.status === 'skipped') stats.skipped++;
            else if (log.status === 'missed') stats.missed++;
        });

        stats.adherence = stats.total > 0
            ? Math.round((stats.taken / stats.total) * 100)
            : 0;

        // Calculate Streak (Client-side)
        // Fetch last 365 days of logs for streak calculation
        let streakQuery = supabase
            .from('medication_logs')
            .select(`
                status,
                scheduled_date,
                medications!inner(family_profile_id)
            `)
            .gte('scheduled_date', new Date(new Date().setDate(new Date().getDate() - 365)).toISOString().split('T')[0])
            .eq('status', 'taken')
            .order('scheduled_date', { ascending: false });

        if (profileId) {
            streakQuery = streakQuery.eq('medications.family_profile_id', profileId);
        } else {
            streakQuery = streakQuery.is('medications.family_profile_id', null);
        }

        const { data: streakLogs, error: streakError } = await streakQuery;

        if (!streakError && streakLogs) {
            // Group by date (set of unique dates)
            const uniqueDates = [...new Set(streakLogs.map(l => l.scheduled_date))];
            let currentStreak = 0;
            let checkDate = new Date();

            // Check if today is taken
            const todayStr = checkDate.toISOString().split('T')[0];
            if (uniqueDates.includes(todayStr)) {
                currentStreak++;
            }

            // Move to yesterday
            checkDate.setDate(checkDate.getDate() - 1);

            // Loop backwards
            while (true) {
                const dateStr = checkDate.toISOString().split('T')[0];
                if (uniqueDates.includes(dateStr)) {
                    currentStreak++;
                    checkDate.setDate(checkDate.getDate() - 1);
                } else {
                    break;
                }

                // Safety break
                if (currentStreak > 365) break;
            }

            stats.streak = currentStreak;
        }

        return stats;
    },
};

// ================================
// AUTH SERVICES
// ================================

export const authService = {
    // Sign up
    async signUp(email, password, fullName) {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                },
            },
        });

        if (error) throw error;
        return data;
    },

    // Sign in
    async signIn(email, password) {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) throw error;
        return data;
    },

    // Sign out
    async signOut() {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
    },

    // Get current session
    async getSession() {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        return data.session;
    },

    // Get current user
    async getUser() {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) throw error;
        return user;
    },
};
