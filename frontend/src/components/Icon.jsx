import React from 'react';

const Icon = ({ name, className = 'w-5 h-5', onClick }) => {
  return (
    <img
      src={`/src/assets/${name}.svg`}
      alt={name}
      className={className}
      onClick={onClick}
    />
  );
};

export default Icon;