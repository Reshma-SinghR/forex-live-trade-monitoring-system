const fs = require('fs');
let code = fs.readFileSync('components/Sidebar.tsx', 'utf-8');

code = code.replace(/const \[isHovered, setIsHovered\] = useState\(false\);/, `const [isHovered, setIsHovered] = useState(false);
  const hoverTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHovered(false);
    }, 200);
  };`);

code = code.replace(/onMouseEnter=\{.*?setIsHovered\(true\).*?\}/, "onMouseEnter={handleMouseEnter}");
code = code.replace(/onMouseLeave=\{.*?setIsHovered\(false\).*?\}/, "onMouseLeave={handleMouseLeave}");

fs.writeFileSync('components/Sidebar.tsx', code);
