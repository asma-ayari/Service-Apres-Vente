const LoadingSpinner = ({ text = 'Chargement...', size = 'md' }) => {
  const sizeClasses = {
    sm: 'h-6 w-6 border-2',
    md: 'h-12 w-12 border-3',
    lg: 'h-16 w-16 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="relative">
        <div className={`${sizeClasses[size]} spinner`}></div>
        <div className={`absolute inset-0 ${sizeClasses[size]} rounded-full border-primary-200 opacity-25`}></div>
      </div>
      <p className="mt-4 text-gray-500 font-medium">{text}</p>
    </div>
  );
};

export default LoadingSpinner;