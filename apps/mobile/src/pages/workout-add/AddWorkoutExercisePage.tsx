import { Redirect } from 'expo-router';

import { useCurrentWorkout } from '@/shared/local/entities/workout';
import { ROUTES } from '@/shared/config/routes';
import { SoftQueryScreen } from '@/shared/ui/kit/SoftQueryScreen';

import { AddView } from './components/AddView';

const AddWorkoutExercisePage = () => {
  const current = useCurrentWorkout();
  return (
    <SoftQueryScreen query={current} fullscreen>
      {({ workout }) => (workout ? <AddView workout={workout} /> : <Redirect href={ROUTES.TODAY} />)}
    </SoftQueryScreen>
  );
};

export default AddWorkoutExercisePage;
