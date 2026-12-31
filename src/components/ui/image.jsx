import React from 'react';

export const Image = React.forwardRef(({ fittingType, focalPointX, focalPointY, originWidth, originHeight, quality, className = '', ...props }, ref) => (
  <img ref={ref} className={`object-contain ${className}`} {...props} />
));
Image.displayName = 'Image';
