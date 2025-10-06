const mongoose = require('mongoose');
require('dotenv').config();

const dbConnect = async () => {
  mongoose.connect(process.env.MONGODB_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('✅ DB connected successfully'))
  .catch((err) => {
    console.log('❌ DB connection failed');
    console.error(err);
    process.exit(1);
  });
};

module.exports = dbConnect;
