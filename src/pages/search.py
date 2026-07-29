import re

path = r'c:\Users\Sayan Maitra\Downloads\browsey\src\pages\WebsiteProfilePage.jsx'
with open(path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

patterns = [
    (r"gridTemplateColumns:\s*'2fr\s+1fr'", '1. skeleton loading grid'),
    (r"gridTemplateColumns:\s*'repeat\(3,\s*1fr\)'", '2. share modal social buttons grid'),
    (r"gridTemplateColumns:\s*'1fr\s+1fr'", '3. edit modal form row'),
    (r"flexWrap:\s*'wrap',\s*gap:\s*24,\s*alignItems:\s*'center',\s*background:\s*'var\(--card-bg\)'", '4. rating breakdown container'),
    (r"textAlign:\s*'center',\s*paddingRight:\s*24,\s*borderRight:\s*'1px\s+solid\s+var\(--border\)',\s*minWidth:\s*110", '5. rating breakdown score box'),
    (r"gridTemplateColumns:\s*'repeat\(auto-fill,\s*minmax\(280px,\s*1fr\)\)'", '6. similar websites grid'),
    (r"fontFamily:\s*'var\(--serif\)',\s*fontSize:\s*34", '7. main title h2'),
    (r"display:\s*'flex',\s*alignItems:\s*'center',\s*gap:\s*14,\s*marginTop:\s*12,\s*fontSize:\s*12.5", '8. quick stats'),
    (r"display:\s*'flex',\s*alignItems:\s*'center',\s*gap:\s*8,\s*flexWrap:\s*'wrap'", '9. header actions')
]

for i, line in enumerate(lines):
    for pat, name in patterns:
        if re.search(pat, line):
            print(f'{i+1}|{line}', end='')
