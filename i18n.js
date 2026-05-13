const i18n = {
  lang: 'zh',
  strings: {
    zh: {
      selectMode: '选择模式',
      classic: '经典',
      classicDesc: '经典俄罗斯方块玩法',
      language: '语言',
      startGame: '开始游戏',
      score: '分数',
      level: '等级',
      lines: '行数',
      next: '下一个',
      controls: '操作',
      move: '移动',
      rotate: '旋转',
      softDrop: '软降',
      hardDrop: '硬降',
      pause: '暂停',
      gameOver: '游戏结束',
      finalScore: '最终得分',
      restart: '重新开始',
      paused: '已暂停',
      resume: '继续',
    },
    en: {
      selectMode: 'Select Mode',
      classic: 'Classic',
      classicDesc: 'Original Tetris gameplay',
      language: 'Language',
      startGame: 'Start Game',
      score: 'SCORE',
      level: 'LEVEL',
      lines: 'LINES',
      next: 'NEXT',
      controls: 'CONTROLS',
      move: 'Move',
      rotate: 'Rotate',
      softDrop: 'Soft Drop',
      hardDrop: 'Hard Drop',
      pause: 'Pause',
      gameOver: 'GAME OVER',
      finalScore: 'Final Score',
      restart: 'RESTART',
      paused: 'PAUSED',
      resume: 'RESUME',
    }
  },
  t(key) {
    return (this.strings[this.lang] && this.strings[this.lang][key]) || key;
  },
  setLang(lang) {
    if (lang === 'zh' || lang === 'en') {
      this.lang = lang;
    }
  }
};
