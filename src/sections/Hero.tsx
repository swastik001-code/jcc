import CinematicExperience from './CinematicExperience';

/**
 * The Hero is the public entry point for the existing cinematic engine.
 * Keeping this adapter thin preserves the current timeline implementation
 * while ensuring the Hero route is actually mounted and progress-aware.
 */
export default function Hero() {
  return <CinematicExperience />;
}
