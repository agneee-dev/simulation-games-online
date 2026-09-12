import { useState, useEffect, useRef, MutableRefObject } from 'react';

interface TrainPhysicsProps {
  throttle: number;
  brake: number;
  weight: number;
  mainSwitch: boolean;
  leadPanto: boolean;
  rearPanto: boolean;
  baseTraction: number;
  stepTraction: number;
  overheadPower: number;
  poweredAxlesPercent: number;
}

interface TrainPhysicsResult {
  speed: number;
  speedRef: MutableRefObject<number>;
  powerRef: MutableRefObject<number>;
}

export function useTrainPhysics({
  throttle,
  brake,
  weight,
  mainSwitch,
  leadPanto,
  rearPanto,
  baseTraction,
  stepTraction,
  overheadPower,
  poweredAxlesPercent
}: TrainPhysicsProps): TrainPhysicsResult {
  const [speed, setSpeed] = useState(0);
  const speedRef = useRef(0);
  const powerRef = useRef(0);

  useEffect(() => {
    const dt = 0.1; // 100ms step
    const interval = setInterval(() => {
      setSpeed(prev => {
        const speed_ms = prev / 3.6; // km/h to m/s
        
        // Engine power limit based on throttle
        const enginePowerLimit = baseTraction + (throttle / 25) * stepTraction;
        // Cap engine power by overhead power
        const currentPower = throttle > 0 ? Math.min(enginePowerLimit, overheadPower) : 0;
        
        // Calculate maximum grip based on Adhesive Weight (weight resting on powered axles)
        const adhesiveWeight = weight * (poweredAxlesPercent / 100);
        // Steel-on-steel adhesion coefficient is approx 0.3. Force (kN) = mass (t) * g (9.81) * adhesion (0.3)
        const startingGrip = adhesiveWeight * 9.81 * 0.3;
        
        // Actual Tractive Effort formula: F = P / v, capped by starting grip
        let tractionForce = 0;
        let effectivePower = 0;
        if (throttle > 0 && mainSwitch && (leadPanto || rearPanto)) {
            tractionForce = speed_ms < 0.1 
                ? Math.min(startingGrip, currentPower * 10) // Small arbitrary multiplier for very low speeds to avoid 0 power issues
                : Math.min(startingGrip, currentPower / Math.max(0.1, speed_ms));
            effectivePower = currentPower;
        }
        
        const maxBraking = 600; // kN
        const brakingForce = (brake / 100) * maxBraking;
        
        // Realistic Train Resistance (Davis Equation approximation)
        // A (journal/bearing friction) + B (flange friction) * v + C (air resistance) * v^2
        // Rolling friction (A and B) scales linearly with train weight.
        const rollingFriction = 0.01 * weight; 
        const flangeFriction = 0.0002 * weight * prev;
        const airResistance = 0.005 * prev * prev;
        
        const drag = rollingFriction + flangeFriction + airResistance; 
        
        let netForce = tractionForce - drag;
        
        if (prev > 0) {
          netForce -= brakingForce;
        } else if (netForce < 0) {
          netForce = 0; // Prevent moving backward from braking or drag
        }

        // F (kN) / m (t) = a (m/s^2)
        const acceleration = netForce / weight; 
        const acc_kmh_s = acceleration * 3.6; // convert to km/h/s
        
        const newSpeed = Math.max(0, prev + acc_kmh_s * dt);
        speedRef.current = newSpeed;
        powerRef.current = effectivePower;
        return newSpeed;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [throttle, brake, weight, mainSwitch, leadPanto, rearPanto, baseTraction, stepTraction, overheadPower, poweredAxlesPercent]);

  return { speed, speedRef, powerRef };
}
