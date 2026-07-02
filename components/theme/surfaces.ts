export const surface = `
  rounded-[var(--kitchen-radius-md)]
  border
  border-kitchen-border
  bg-kitchen-surface
  shadow-[var(--kitchen-shadow-sm)]
`;

export const surfaceRaised = `
  rounded-[var(--kitchen-radius-md)]
  border
  border-kitchen-border
  bg-kitchen-surface-raised
  shadow-[var(--kitchen-shadow-md)]
`;

export const surfaceFloating = `
  rounded-[var(--kitchen-radius-lg)]
  border
  border-kitchen-border
  bg-kitchen-surface-floating
  shadow-[var(--kitchen-shadow-lg)]
`;

export const surfaceInteractive = `
  transition-all
  duration-300

  hover:-translate-y-[2px]
  hover:border-kitchen-border-strong
  hover:shadow-[var(--kitchen-shadow-lg)]
`;