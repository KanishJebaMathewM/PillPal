-- Function to calculate current streak
CREATE OR REPLACE FUNCTION get_user_streak(p_user_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    streak INTEGER := 0;
    check_date DATE := CURRENT_DATE;
    has_activity BOOLEAN;
BEGIN
    LOOP
        -- Check if there's any 'taken' log for this date for the user
        SELECT EXISTS (
            SELECT 1
            FROM medication_logs ml
            JOIN medications m ON ml.medication_id = m.id
            WHERE m.user_id = p_user_id
            AND ml.scheduled_date = check_date
            AND ml.status = 'taken'
        ) INTO has_activity;

        IF has_activity THEN
            streak := streak + 1;
        ELSE
            -- If it's today and no activity, don't break the streak yet (user might take later)
            IF check_date = CURRENT_DATE THEN
                NULL; -- Do nothing, just continue to yesterday
            ELSE
                EXIT; -- Break loop if a past day is missed
            END IF;
        END IF;

        -- Move to previous day
        check_date := check_date - 1;
        
        -- Safety break to prevent infinite loops (though simplified date logic shouldn't loop)
        IF check_date < (CURRENT_DATE - 365) THEN
            EXIT;
        END IF;
    END LOOP;

    RETURN streak;
END;
$$;
