import urllib.request
import json
import xml.etree.ElementTree as ET
from xml.dom import minidom
import os

BASE_URL = "https://browsey.space"
API_BASE = "http://localhost:5173/api"

def fetch_json(endpoint):
    try:
        req = urllib.request.Request(f"{API_BASE}{endpoint}", headers={"User-Agent": "BrowseySitemapGenerator/1.0"})
        res = urllib.request.urlopen(req)
        data = json.loads(res.read().decode("utf-8"))
        return data.get("data", data)
    except Exception as e:
        print(f"Error fetching {endpoint}: {e}")
        return []

def main():
    urls = []

    # 1. Core Static Pages
    static_pages = [
        ("/", "1.0", "daily"),
        ("/explore", "0.9", "daily"),
        ("/categories", "0.8", "weekly"),
        ("/collections", "0.8", "daily"),
        ("/trending", "0.8", "daily"),
        ("/blog", "0.8", "weekly"),
        ("/submit", "0.7", "monthly"),
        ("/advertise", "0.6", "monthly"),
        ("/privacy", "0.3", "monthly"),
        ("/terms", "0.3", "monthly"),
        ("/support", "0.4", "monthly"),
    ]

    for path, priority, freq in static_pages:
        urls.append((f"{BASE_URL}{path}", priority, freq))

    # 2. Dynamic Categories
    categories = fetch_json("/categories")
    for cat in categories:
        slug = cat.get("slug")
        if slug:
            urls.append((f"{BASE_URL}/categories/{slug}", "0.8", "weekly"))

    # 3. Dynamic Website Profiles (EVERY listed website)
    websites = fetch_json("/websites?limit=1000")
    for site in websites:
        slug = site.get("slug")
        if slug:
            urls.append((f"{BASE_URL}/website/{slug}", "0.9", "daily"))

    # 4. Dynamic Collections (EVERY curated collection)
    collections = fetch_json("/collections")
    for col in collections:
        col_id = col.get("id")
        if col_id:
            urls.append((f"{BASE_URL}/collections/{col_id}", "0.8", "daily"))

    # Build XML document
    urlset = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    
    for loc_url, priority_val, changefreq_val in urls:
        url_elem = ET.SubElement(urlset, "url")
        loc_elem = ET.SubElement(url_elem, "loc")
        loc_elem.text = loc_url
        changefreq_elem = ET.SubElement(url_elem, "changefreq")
        changefreq_elem.text = changefreq_val
        priority_elem = ET.SubElement(url_elem, "priority")
        priority_elem.text = priority_val

    xml_str = minidom.parseString(ET.tostring(urlset)).toprettyxml(indent="  ")
    # Clean up empty lines
    clean_xml = "\n".join([line for line in xml_str.split("\n") if line.strip()])

    out_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public", "sitemap.xml")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(clean_xml)

    print(f"Successfully generated sitemap.xml with {len(urls)} URLs at {out_path}")

if __name__ == "__main__":
    main()
