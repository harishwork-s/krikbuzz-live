const SIZE_CLASSES = {
  xs: 'h-6 w-6',
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
};

export default function BrandLogo({ size = 'md', className = '' }) {
  const dims = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <img
      src="/krikbuzz-logo.webp"
      alt="Krikbuzz Live logo"
      className={`${dims} object-contain shrink-0 select-none ${className}`}
      draggable="false"
    />
  );
}
