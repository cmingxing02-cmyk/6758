from base.parser import Parser as BaseParser
import time
import hashlib
import requests
import json
from urllib.parse import parse_qs
from datetime import datetime

class Parser(BaseParser):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.session = requests.Session()
        
    @staticmethod
    def get_string_md5(s):
        return hashlib.md5(s.encode('utf-8')).hexdigest()
    
    @staticmethod
    def get_date_string(date):
        return f"{date.year}{str(date.month).zfill(2)}{str(date.day).zfill(2)}"
    
    def get_dd_calcu_720p(self, pu_data, program_id):
        keys = "0123456789"
        dd_calcu = []
        
        for i in range(len(pu_data) // 2):
            dd_calcu.append(pu_data[len(pu_data) - i - 1])
            dd_calcu.append(pu_data[i])
            
            if i == 1:
                dd_calcu.append("e")
            elif i == 2:
                date_str = self.get_date_string(datetime.now())
                if len(date_str) > 6:
                    dd_calcu.append(keys[int(date_str[6])])
                else:
                    dd_calcu.append("0")
            elif i == 3:
                if len(program_id) > 2:
                    dd_calcu.append(keys[int(program_id[2])])
                else:
                    dd_calcu.append("0")
            elif i == 4:
                dd_calcu.append("0")
        
        return "".join(dd_calcu)
    
    def get_dd_calcu_url_720p(self, pu_data_url, program_id):
        if "&puData=" not in pu_data_url:
            return pu_data_url
        
        try:
            query_params = pu_data_url.split("?")[1] if "?" in pu_data_url else pu_data_url
            params = parse_qs(query_params)
            pu_data = params.get("puData", [""])[0]
            
            if not pu_data:
                return pu_data_url
                
            dd_calcu = self.get_dd_calcu_720p(pu_data, program_id)
            
            url_parts = pu_data_url.split("?")
            base_url = url_parts[0]
            query_string = url_parts[1] if len(url_parts) > 1 else ""
            
            if query_string:
                if "&ddCalcu=" in query_string or "?ddCalcu=" in query_string:
                    if "&ddCalcu=" in query_string:
                        query_string = query_string.split("&ddCalcu=")[0]
                    else:
                        query_string = query_string.split("?ddCalcu=")[0]
                
                separator = "&" if "?" in base_url else "?"
                return f"{base_url}{separator}{query_string}&ddCalcu={dd_calcu}"
            else:
                separator = "&" if "?" in base_url else "?"
                return f"{base_url}{separator}ddCalcu={dd_calcu}"
                
        except Exception:
            return pu_data_url
    
    def get_android_url_720p(self, pid):
        timestamp = int(time.time() * 1000)
        app_version = "26000009"
        
        headers = {
            "AppVersion": "2600000900",
            "TerminalId": "android",
            "X-UP-CLIENT-CHANNEL-ID": "2600037000-99000-200300220100002",
            "User-Agent": "Mozilla/5.0 (Linux; Android 10; SM-G975F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.114 Mobile Safari/537.36",
            "Accept": "application/json",
            "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
            "Connection": "keep-alive"
        }
        
        str_to_hash = f"{timestamp}{pid}{app_version}"
        md5_hash = self.get_string_md5(str_to_hash)
        
        salt = 66666601
        suffix = "770fafdf5ba04d279a59ef1600baae98migu6666"
        sign = self.get_string_md5(md5_hash + suffix)
        
        rate_type = 3
        if pid == "608831231":
            rate_type = 2
        
        base_url = "https://play.miguvideo.com/playurl/v1/play/playurl"
        params = f"?sign={sign}&rateType={rate_type}&contId={pid}&timestamp={timestamp}&salt={salt}"
        full_url = base_url + params
        
        try:
            response = self.session.get(full_url, headers=headers, timeout=10)
            response.raise_for_status()
            
            resp_data = response.json()
            
            if resp_data.get("code") != "200" and resp_data.get("resultCode") != "200":
                return None
            
            body = resp_data.get("body", {})
            url_info = body.get("urlInfo", {})
            url = url_info.get("url")
            
            if not url:
                return None
            
            res_url = self.get_dd_calcu_url_720p(url, pid)
            
            return res_url
            
        except Exception:
            return None
    
    def parse(self, params):
        pid = params.get("id", "641886683")
        playseek = params.get("playseek")
        
        try:
            final_url = self.get_android_url_720p(pid)
            
            if final_url and playseek:
                parts = playseek.split('-')
                if len(parts) == 2:
                    starttime, endtime = parts
                    separator = '&' if '?' in final_url else '?'
                    final_url += f"{separator}playbackbegin={starttime}&playbackend={endtime}"
            
            if final_url:
                return {"url": final_url}
            else:
                return {}
                
        except Exception:
            return {}
    
    def proxy(self, url, headers):
        try:
            response = self.session.get(url, headers=headers, stream=True, timeout=30)
            response.raise_for_status()
            
            return response.iter_content(chunk_size=8192), dict(response.headers)
            
        except Exception:
            return b"", {}
    
    def stop(self):
        if hasattr(self, 'session') and self.session:
            self.session.close()
            self.session = None
    
    def __del__(self):
        self.stop()