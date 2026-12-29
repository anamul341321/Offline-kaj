DO $$ DECLARE d text; BEGIN
 d := pg_get_functiondef('public.reserve_base_eth()'::regprocedure);
 IF position('LIMIT least(2,CASE WHEN slots>0 THEN slots ELSE 2 END)' in d)=0 THEN RAISE EXCEPTION 'reserve_base_eth pick limit not found'; END IF;
 EXECUTE replace(d,'LIMIT least(2,CASE WHEN slots>0 THEN slots ELSE 2 END)','LIMIT least(5,CASE WHEN slots>0 THEN slots ELSE 5 END)');
 d := pg_get_functiondef('public.tick_base_eth()'::regprocedure);
 IF position('FOR n IN 1..4 LOOP' in d)=0 THEN RAISE EXCEPTION 'tick_base_eth loop not found'; END IF;
 EXECUTE replace(d,'FOR n IN 1..4 LOOP','FOR n IN 1..5 LOOP');
END $$;