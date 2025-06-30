import AuthForm from '../components/auth/AuthForm';
import InfoCard from '../components/auth/InfoCard';

const Auth: React.FC = () => {
  return (
    <div className="min-h-screen bg-neutral-950 flex">
      <div className="flex-1 flex items-center justify-center p-6 lg:p-8">
        <AuthForm />
      </div>

      <div className="hidden lg:flex flex-1">
        <InfoCard />
      </div>
    </div>
  );
};

export default Auth;
