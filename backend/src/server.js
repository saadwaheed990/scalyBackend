import './config/env.js';
import app from './app.js';

const port = process.env.PORT || 8180;

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});


