const { HardwareRepository } = require('../src/lib/repository');

console.log('Testing repository imports...');
console.log('Total products:', HardwareRepository.getAllProducts().length);
console.log('Total news:', HardwareRepository.getAllNews().length);
console.log('Total brands:', HardwareRepository.getAllBrands().length);
