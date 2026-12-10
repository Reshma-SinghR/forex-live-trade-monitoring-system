const fs = require('fs');
let content = fs.readFileSync('index.html', 'utf8');

// Restore the visible error reporting
content = content.replace(/<script>[\s\S]*?<\/script>/g, `<script>
      window.onerror = function(message, source, lineno, colno, error) {
        document.body.innerHTML = '<div style="color:red;font-size:20px;padding:20px;z-index:9999;position:relative;background:black;width:100vw;height:100vh;">Global Error: ' + message + '<br/>' + (error ? error.stack : '') + '</div>';
        return false;
      };
      window.addEventListener("unhandledrejection", function(e) {
        document.body.innerHTML = '<div style="color:red;font-size:20px;padding:20px;z-index:9999;position:relative;background:black;width:100vw;height:100vh;">Unhandled Rejection: ' + e.reason + '</div>';
      });
    </script>`);

fs.writeFileSync('index.html', content);
