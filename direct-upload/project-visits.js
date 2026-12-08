(()=>{
const digitShapes = [
 [' _ ','| |','|_|'], ['   ','  |','  |'], [' _ ',' _|','|_ '],
 [' _ ',' _|',' _|'], ['   ','|_|','  |'], [' _ ','|_ ',' _|'],
 [' _ ','|_ ','|_|'], [' _ ','  |','  |'], [' _ ','|_|','|_|'],
 [' _ ','|_|',' _|']
];
async function loadVisits() {
 const display = document.getElementById('digits'), status = document.getElementById('counter-state');
 try {
  const response = await fetch('https://count.getloli.com/record/@Enadorry', {
   cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error('Counter unavailable');
  const {name, num} = await response.json();
  if (name !== 'Enadorry' || !Number.isSafeInteger(num) || num < 0) throw new Error('Invalid counter');
  const digits = Array.from(String(num).padStart(7,'0'), digit => digitShapes[Number(digit)]);
  display.textContent = [0,1,2].map(row => digits.map(shape => shape[row]).join(' ')).join('\n');
  display.parentElement.setAttribute('aria-label', num + ' total visits. View counter statistics');
  status.hidden = true;
  display.hidden = false;
 } catch {
  status.textContent = 'counter offline';
 }
}
loadVisits();
})();
