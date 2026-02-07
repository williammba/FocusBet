
-- Create a function to compute coupon status from its picks
CREATE OR REPLACE FUNCTION public.compute_coupon_status(p_coupon_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total integer;
  v_won integer;
  v_lost integer;
  v_void integer;
  v_pending integer;
BEGIN
  SELECT 
    count(*),
    count(*) FILTER (WHERE p.status = 'won'),
    count(*) FILTER (WHERE p.status = 'lost'),
    count(*) FILTER (WHERE p.status = 'void'),
    count(*) FILTER (WHERE p.status = 'pending')
  INTO v_total, v_won, v_lost, v_void, v_pending
  FROM coupon_picks cp
  JOIN picks p ON p.id = cp.pick_id
  WHERE cp.coupon_id = p_coupon_id;

  -- No picks = active
  IF v_total = 0 THEN
    RETURN 'active';
  END IF;

  -- Any pick lost = coupon lost
  IF v_lost > 0 THEN
    RETURN 'lost';
  END IF;

  -- All picks void = coupon void
  IF v_void = v_total THEN
    RETURN 'void';
  END IF;

  -- All non-void picks are won (and at least one won) = coupon won
  IF v_pending = 0 AND v_won > 0 AND (v_won + v_void) = v_total THEN
    RETURN 'won';
  END IF;

  -- Otherwise still active (pending picks remain)
  RETURN 'active';
END;
$$;

-- Create trigger function to auto-update coupon status when a pick status changes
CREATE OR REPLACE FUNCTION public.update_coupon_status_on_pick_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_coupon_id uuid;
BEGIN
  -- Find all coupons containing this pick
  FOR v_coupon_id IN
    SELECT coupon_id FROM coupon_picks WHERE pick_id = NEW.id
  LOOP
    UPDATE coupons 
    SET status = compute_coupon_status(v_coupon_id)
    WHERE id = v_coupon_id;
  END LOOP;
  
  RETURN NEW;
END;
$$;

-- Create the trigger on picks table
CREATE TRIGGER trigger_update_coupon_status
AFTER UPDATE OF status ON public.picks
FOR EACH ROW
EXECUTE FUNCTION public.update_coupon_status_on_pick_change();
