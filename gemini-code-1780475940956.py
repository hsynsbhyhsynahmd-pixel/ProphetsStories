import os

def create_interactive_gallery(search_dir, output_html):
    print("[*] جاري إنشاء المعرض التفاعلي... ⏳")
    
    html_content = """
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
    <meta charset="utf-8">
    <title>أداة الفرز البصري التفاعلية - حسين المبرمج</title>
    <style>
        body { background-color: #0a0a0a; color: #00ff00; font-family: 'Courier New', monospace; text-align: center; margin: 0; padding: 20px;}
        ::-webkit-scrollbar { width: 10px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #00ff00; }
        
        #control-panel { 
            background: #151515; padding: 20px; border-radius: 10px; border: 2px solid #00ff00; 
            margin-bottom: 20px; position: sticky; top: 10px; z-index: 100; box-shadow: 0 5px 15px rgba(0,0,0,0.8);
        }
        textarea { 
            width: 95%; height: 120px; background: #000; color: #fff; border: 1px solid #555; 
            padding: 10px; direction: ltr; margin-top: 10px; border-radius: 5px; font-size: 14px; resize: none;
        }
        button { 
            background: #00ff00; color: #000; border: none; padding: 12px 25px; 
            font-weight: bold; cursor: pointer; margin-top: 10px; border-radius: 5px; font-size: 16px;
        }
        button:hover { background: #00cc00; }
        
        .gallery { display: flex; flex-wrap: wrap; justify-content: center; gap: 15px; margin-top: 30px;}
        .card { 
            background: #111; padding: 10px; border-radius: 8px; border: 2px solid transparent; 
            cursor: pointer; transition: all 0.2s ease; position: relative; width: 160px;
        }
        .card:hover { transform: translateY(-5px); border-color: #444; }
        .card.selected { 
            border-color: #00ff00; background: #002200; transform: translateY(-5px); 
            box-shadow: 0 0 15px rgba(0,255,0,0.3);
        }
        .card.selected::after { 
            content: '✔️'; position: absolute; top: 5px; right: 5px; 
            font-size: 20px; background: rgba(0,0,0,0.7); border-radius: 50%; padding: 2px;
        }
        img { width: 100%; height: 160px; object-fit: cover; border-radius: 5px; pointer-events: none;}
        .name { font-size: 11px; margin-top: 8px; word-break: break-all; color: #aaa; pointer-events: none;}
    </style>
    </head>
    <body>
    
    <div id="control-panel">
        <h2>🛠️ أداة فرز وتحديد الصور</h2>
        <p>الصور المحددة: <span id="counter" style="font-weight:bold; font-size:1.4em; color: #fff;">0</span></p>
        <textarea id="output-code" readonly placeholder="حدد الصور من تحت، وكود النقل هيتكتب هنا أوتوماتيك..."></textarea>
        <br>
        <button onclick="copyCode()">نسخ كود البايثون للنقل 🐍</button>
    </div>
    
    <div class="gallery">
    """
    
    count = 0
    for root, dirs, files in os.walk(search_dir):
        for file in files:
            if file.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')):
                file_path = os.path.join(root, file).replace('\\', '/')
                file_uri = f"file:///{file_path}"
                
                # إضافة كارت الصورة مع مسارها الحقيقي في الـ onclick
                html_content += f'''
                <div class="card" onclick="toggleSelect(this, '{file_path}')">
                    <img loading="lazy" src="{file_uri}">
                    <div class="name">{file}</div>
                </div>
                '''
                count += 1
                
    html_content += """
    </div>
    
    <script>
        let selectedFiles = [];
        const textArea = document.getElementById('output-code');
        const counter = document.getElementById('counter');
        
        // المسار اللي الصور المحددة هتتنقل ليه
        const destFolder = "C:/Users/engmo/Downloads/Selected_Target_Images";
        
        function toggleSelect(element, filePath) {
            element.classList.toggle('selected');
            
            if (element.classList.contains('selected')) {
                selectedFiles.push(filePath);
            } else {
                selectedFiles = selectedFiles.filter(path => path !== filePath);
            }
            
            updateCode();
        }
        
        function updateCode() {
            counter.innerText = selectedFiles.length;
            
            if (selectedFiles.length === 0) {
                textArea.value = "";
                return;
            }
            
            // تجهيز كود البايثون اللي هيتنسخ
            let pyCode = "import os, shutil\\n\\n";
            pyCode += `dest_dir = r"${destFolder}"\\n`;
            pyCode += "os.makedirs(dest_dir, exist_ok=True)\\n\\n";
            pyCode += "files_to_copy = [\\n";
            
            selectedFiles.forEach(path => {
                pyCode += `    r"${path}",\\n`;
            });
            
            pyCode += "]\\n\\n";
            pyCode += "for f in files_to_copy:\\n";
            pyCode += "    try:\\n";
            pyCode += "        shutil.copy2(f, dest_dir)\\n";
            pyCode += "    except:\\n";
            pyCode += "        pass\\n\\n";
            pyCode += "print(f'تم نقل {len(files_to_copy)} صورة بنجاح!')";
            
            textArea.value = pyCode;
        }
        
        function copyCode() {
            if (selectedFiles.length === 0) {
                alert("حدد صور الأول يا هندسة!");
                return;
            }
            textArea.select();
            document.execCommand('copy');
            alert("تم نسخ الكود! روح حطه في ملف بايثون جديد وشغله 🚀");
        }
    </script>
    </body>
    </html>
    """
    
    with open(output_html, "w", encoding="utf-8") as f:
        f.write(html_content)
        
    print(f"\n[✓] عاش يا بطل! تم عمل المعرض التفاعلي.")
    print(f"[*] افتح الملف ده وحدد براحتك:\n{output_html}")

if __name__ == "__main__":
    # مسار المجلد اللي فيه كل الصور
    SEARCH_FOLDER = r"C:\Users\engmo\Downloads\All_WA_Recovered (1)\All_WA_Recovered"
    
    # المعرض الجديد اللي هيطلع
    OUTPUT_HTML = r"C:\Users\engmo\Desktop\Interactive_Gallery.html"

    create_interactive_gallery(SEARCH_FOLDER, OUTPUT_HTML)