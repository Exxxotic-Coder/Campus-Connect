const Card = ({ 
  children, 
  className = '', 
  onClick,
  hover = false 
}) => {
  const hoverClasses = hover ? 'hover:shadow-lg transition-shadow duration-200 cursor-pointer' : '';
  
  return (
    <div 
      className={`bg-white rounded-lg shadow-md p-6 ${hoverClasses} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

export default Card;
