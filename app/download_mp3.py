import os
import json

# 1. مسار الفولدر اللي فيه الفيديوهات على جهازك (تأكد من المسار الصحيح)
folder_path = r"D:\HN\ProphetsStories\assets\videos" 

# 2. الرابط الأساسي بتاع الألبوم اللي هترفع عليه الفيديوهات على موقع Archive.org
# (كمثال، هنسميه yaqeen-aleman-videos-2026)
base_url = "https://archive.org/download/yaqeen-aleman-videos-2026/"

output_data = []

# 3. البايثون هيلف على كل ملف فيديو ويحوله لرابط
# ضفت أشهر صيغ الفيديوهات عشان مفيش حاجة تقع منه
for index, filename in enumerate(os.listdir(folder_path)):
    if filename.endswith(('.mp4', '.mkv', '.avi', '.mov', '.m4v')):
        
        # تنظيف اسم الملف عشان نخليه عنوان شيك للقصة
        title = filename.replace('_', ' ').replace('-', ' ').replace('.mp4', '').replace('.mkv', '').replace('.avi', '').replace('.mov', '').replace('.m4v', '').title()
        
        # تكوين الرابط المباشر
        file_url = base_url + filename
        
        # إضافته للقائمة
        output_data.append({
            "id": index,
            "title": title,
            "file": file_url
        })

# 4. طباعة الكود جاهز للتطبيق بتاعنا
print("==== انسخ الكود ده وحطه في ملف قصص الأنبياء ====\n")
print("const PROPHET_STORIES = ", json.dumps(output_data, indent=2, ensure_ascii=False).replace('"', "'"))
print("\n===========================================")