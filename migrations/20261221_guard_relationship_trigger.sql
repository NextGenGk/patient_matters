-- Guard update_doctor_patient_relationship() so orphan appointments (where the
-- doctor or patient account has been deleted) can still be cancelled/updated
-- without triggering a foreign-key violation on doctor_patient_relationships.
CREATE OR REPLACE FUNCTION public.update_doctor_patient_relationship()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
    IF EXISTS (SELECT 1 FROM public.doctors WHERE did = NEW.did)
       AND EXISTS (SELECT 1 FROM public.patients WHERE pid = NEW.pid) THEN
        INSERT INTO public.doctor_patient_relationships (did, pid, first_appointment_date, last_appointment_date, total_appointments)
        VALUES (
            NEW.did,
            NEW.pid,
            NEW.scheduled_date,
            NEW.scheduled_date,
            1
        )
        ON CONFLICT (did, pid) DO UPDATE
        SET
            last_appointment_date = GREATEST(doctor_patient_relationships.last_appointment_date, NEW.scheduled_date),
            total_appointments = doctor_patient_relationships.total_appointments + 1,
            updated_at = CURRENT_TIMESTAMP;
    END IF;

    RETURN NEW;
END;
$function$;
