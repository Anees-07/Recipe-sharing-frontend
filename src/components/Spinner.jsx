const Spinner = ({ size = 'md', center = true }) => {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-10 h-10 border-4',
    lg: 'w-16 h-16 border-4',
  };

  return (
    <div className={center ? 'flex justify-center items-center py-12' : 'inline-flex'}>
      <div
        className={`${sizeClasses[size]} border-orange-200 border-t-orange-500 rounded-full animate-spin`}
      />
    </div>
  );
};

export default Spinner;
