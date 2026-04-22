const Button = ({ 
  children, 
  onClick, 
  type = 'button', 
  variant = 'primary', 
  disabled = false,
  fullWidth = false,
  className = '',
  icon: Icon
}) => {
  const baseClasses = 'px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-primary text-white hover:bg-blue-700 active:scale-95',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300 active:scale-95',
    emergency: 'bg-emergency text-white hover:bg-red-700 active:scale-95 shadow-lg',
    outline: 'border-2 border-primary text-primary hover:bg-primary hover:text-white',
    ghost: 'text-gray-700 hover:bg-gray-100',
    success: 'bg-green-600 text-white hover:bg-green-700 active:scale-95',
  };

  const widthClass = fullWidth ? 'w-full' : '';
  const finalClasses = `${baseClasses} ${variants[variant]} ${widthClass} ${className}`;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={finalClasses}
    >
      {Icon && <Icon size={20} />}
      {children}
    </button>
  );
};

export default Button;
