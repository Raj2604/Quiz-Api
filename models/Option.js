class Option {
  constructor(id, text, isCorrect = false) {
    this.id = id;
    this.text = text;
    this.isCorrect = isCorrect;
  }

  validate() {
    const errors = [];

    if (!this.text || this.text.trim().length === 0) {
      errors.push('Option text is required');
    }

    if (this.text && this.text.length > 200) {
      errors.push('Option text must be 200 characters or less');
    }

    return errors;
  }
}

module.exports = Option;
