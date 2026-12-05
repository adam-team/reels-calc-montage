import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';
// Oswald — узкие заголовки, Montserrat — субтитры, Inter Tight — крупный текст (все с казахскими буквами)
loadFont({family: 'Oswald', url: staticFile('fonts/Oswald-Variable.ttf'), weight: '200 700'});
loadFont({family: 'Montserrat', url: staticFile('fonts/Montserrat-Variable.ttf'), weight: '100 900'});
loadFont({family: 'Inter Tight', url: staticFile('fonts/InterTight-Variable.ttf'), weight: '100 900'});
