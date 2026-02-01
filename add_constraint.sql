-- Add unique constraint to medication_logs to enable upsert
ALTER TABLE medication_logs
ADD CONSTRAINT unique_medication_log 
UNIQUE (medication_id, scheduled_date, scheduled_time);
