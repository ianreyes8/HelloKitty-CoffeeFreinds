import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '@fontsource/fredoka/700.css';
import '@fontsource/nunito/500.css';
import '@fontsource/nunito/600.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import '@fontsource/dancing-script/500.css';
import '@fontsource/dancing-script/600.css';
import '@fontsource/dancing-script/700.css';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {activarSinInternet} from './utils/sinInternet';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
activarSinInternet();
