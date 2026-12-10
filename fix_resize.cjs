const fs = require('fs');
let appContent = fs.readFileSync('App.tsx', 'utf8');

const resizeLogic = `  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 1024 : false);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);`;

appContent = appContent.replace(/const \[isMobile, setIsMobile\] = useState\(window\.innerWidth < 1024\);/g, resizeLogic);
fs.writeFileSync('App.tsx', appContent);
