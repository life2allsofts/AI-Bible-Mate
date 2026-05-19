export const CORRECT_SOUND = 'https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3';
export const WRONG_SOUND = 'https://assets.mixkit.co/active_storage/sfx/2003/2003-preview.mp3';
export const LEVEL_COMPLETE_SOUND = 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3';
export const BG_MUSIC = 'https://cdn.pixabay.com/audio/2022/10/14/audio_9939f770f7.mp3';

export const LEVEL_THEMES = [
  { level: 1, verse: "In the beginning, God created the heavens and the earth.", ref: "Genesis 1:1" },
  { level: 2, verse: "The Lord is my shepherd; I shall not want.", ref: "Psalm 23:1" },
  { level: 3, verse: "Trust in the Lord with all your heart...", ref: "Proverbs 3:5" },
  { level: 4, verse: "For I am not ashamed of the gospel...", ref: "Romans 1:16" },
  { level: 5, verse: "He will wipe away every tear from their eyes...", ref: "Revelation 21:1" }
];

export const INITIAL_ACHIEVEMENTS = [
  { id: 'first_win', title: 'Beginner Disciple', description: 'Complete Level 1', icon: '🌱', unlocked: false },
  { id: 'streak_3', title: 'Faithful Follower', description: 'Maintain a 3-day streak', icon: '🔥', unlocked: false },
  { id: 'perfect_score', title: 'Scripture Scholar', description: 'Get 10/10 in any quiz', icon: '🎓', unlocked: false },
  { id: 'expert_king', title: 'Theologian', description: 'Win on Expert difficulty', icon: '👑', unlocked: false }
];

export const CATEGORIES = ['All', 'Old Testament', 'New Testament', 'Gospels', 'Paul\'s Letters', 'Prophets', 'Revelation'];
export const DIFFICULTIES = ['Easy', 'Normal', 'Hard', 'Expert'];
