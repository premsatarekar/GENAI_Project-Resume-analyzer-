const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
});

export const formatDate = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return dateFormatter.format(date);
};
