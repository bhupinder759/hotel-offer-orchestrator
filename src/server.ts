import { createApp } from './app';
import { config } from './config';

createApp().listen(config.port, () => {
  console.log(`api running on http://localhost:${config.port}`);
});
