const fs = require('fs');
let code = fs.readFileSync('components/ACMView.tsx', 'utf-8');

code = code.replace(
  /const \[customPairs, setCustomPairs\] = useState<string\[\]>\(\[\]\);/,
  `const [customPairs, setCustomPairs] = useState<string[]>(() => {
        try {
            const saved = localStorage.getItem('jus_acm_pairs');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem('jus_acm_pairs', JSON.stringify(customPairs));
    }, [customPairs]);`
);

fs.writeFileSync('components/ACMView.tsx', code);
