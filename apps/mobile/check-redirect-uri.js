// Script para verificar qual redirect URI o Expo está usando
const { getDefaultConfig } = require('expo/metro-config');

// Pega a configuração do app.json
const appJson = require('./app.json');

const scheme = appJson.expo.scheme || 'dindin';
const slug = appJson.expo.slug || 'dindin-mobile';

console.log('\n=== INFORMAÇÕES DO EXPO ===\n');
console.log('Slug:', slug);
console.log('Scheme:', scheme);
console.log('\n=== REDIRECT URIs QUE VOCÊ PRECISA ADICIONAR ===\n');
console.log('1. Para Expo Go (desenvolvimento):');
console.log(`   https://auth.expo.io/@anonymous/${slug}`);
console.log(`   https://auth.expo.io/@SEU_USERNAME/${slug}`);
console.log('\n2. Para build standalone:');
console.log(`   ${scheme}://`);
console.log('\n=== ADICIONE ESTES NO GOOGLE CLOUD CONSOLE ===\n');
console.log('Google Cloud Console > APIs & Services > Credentials');
console.log('> Web client (OAuth 2.0 Client ID)');
console.log('> Authorized redirect URIs\n');
