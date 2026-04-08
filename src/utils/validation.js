export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password) => {
  // At least 6 characters, 1 uppercase, 1 lowercase, 1 number
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;
  return passwordRegex.test(password);
};

export const validatePhone = (phone) => {
  const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
  return phoneRegex.test(phone);
};

export const validateUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch (error) {
    return false;
  }
};

export const validateYoutubeUrl = (url) => {
  const youtubeRegex = /^(https?:\/\/)?(www\.)?youtube\.com\/.*|youtu\.be\/.*/;
  return youtubeRegex.test(url);
};

export const validateVimeoUrl = (url) => {
  const vimeoRegex = /^(https?:\/\/)?(www\.)?vimeo\.com\/.*/;
  return vimeoRegex.test(url);
};

export const getYoutubeVideoId = (url) => {
  const regex = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^\&\?\s]+)/;
  const match = url.match(regex);
  return match ? match[1] : null;
};

export const validateRequiredFields = (data, requiredFields) => {
  const errors = {};
  for (const field of requiredFields) {
    if (!data[field] || (typeof data[field] === 'string' && !data[field].trim())) {
      errors[field] = `${field} is required`;
    }
  }
  return Object.keys(errors).length > 0 ? errors : null;
};
