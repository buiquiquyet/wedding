import type { Variants, Transition } from "framer-motion";

// Animation xuất hiện từ dưới lên
export const fadeUp: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
  },
};

// Animation xuất hiện từ trên xuống
export const fadeDown: Variants = {
  hidden: {
    opacity: 0,
    y: -20,
  },
  visible: {
    opacity: 1,
    y: 0,
  },
};

// Animation mờ dần
export const fadeIn: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
  },
};

// Animation phóng to nhẹ
export const fadeScale: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.7,
  },
  visible: {
    opacity: 1,
    scale: 1,
  },
};

// Animation trượt từ trái hoặc phải
export const slideHorizontal = (direction: -1 | 1): Variants => ({
  hidden: {
    opacity: 0,
    x: direction * 35,
  },
  visible: {
    opacity: 1,
    x: 0,
  },
});

// Animation tên khách mời
export const guestNameAnimation: Variants = {
  hidden: {
    opacity: 0,
    y: 25,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
  },
};

// Tạo transition dùng chung
export const createTransition = (delay = 0, duration = 0.9): Transition => ({
  duration,
  delay,
  ease: "easeOut",
});

// Animation bàn tay nhấp nhô
export const handAnimation = {
  hidden: {
    opacity: 0,
    y: 15,
  },
  visible: {
    opacity: 1,
    y: 0,
  },
  floating: {
    opacity: 1,
    y: [0, -5, 0],
    scale: [1, 1.04, 1],
  },
};

export const handTransition: Transition = {
  opacity: {
    duration: 0.8,
    delay: 1,
  },
  y: {
    duration: 1.4,
    repeat: Infinity,
    ease: "easeInOut",
    delay: 1,
  },
  scale: {
    duration: 1.4,
    repeat: Infinity,
    ease: "easeInOut",
    delay: 1,
  },
};
