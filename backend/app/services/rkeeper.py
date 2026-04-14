import xmltodict
import logging
from typing import Dict, Any, List
import httpx
from app.core.config import settings
import ssl
import uuid

logger = logging.getLogger(__name__)

# --- CONFIGURATION ---
MOCK_MODE = False  # Disabled: Real rKeeper server is back online!

# Basic HTTPS client ignoring self-signed certs (common for local rk servers)
def get_httpx_client():
    # Use standard ssl.create_default_context but relax it for local/dev servers
    context = ssl._create_unverified_context()
    return httpx.AsyncClient(verify=False, timeout=30.0)

async def _send_rk_query(xml_body: str) -> Dict[str, Any]:
    # Mock behavior for all queries
    if MOCK_MODE:
        logger.info("[RKEEPER MOCK] Query intercepted and mocked.")
        return {"@Success": "1", "Status": "Ok", "RK7Reference": {"Items": {"Item": []}}}

    async with get_httpx_client() as client:
        try:
            logger.info(f"[RKEEPER SENDING] To {settings.RK_HOST}")
            response = await client.post(
                settings.RK_HOST,
                content=xml_body,
                auth=(settings.RK_LOGIN, settings.RK_PASSWORD),
                headers={"Content-Type": "text/xml; charset=utf-8"}
            )
            
            # Detailed logging for errors
            if response.status_code != 200:
                logger.error(f"[RKEEPER ERROR] Status: {response.status_code}")
                logger.error(f"[RKEEPER ERROR] Body: {response.text}")
                
            response.raise_for_status()
            parsed = xmltodict.parse(response.text)
            
            result = parsed.get("RK7QueryResult", {})
            if result.get("@Success") != "1" and result.get("@Status", "").lower() != "ok":
                error_msg = result.get("@ErrorText") or result.get("Error", {}).get("@Message", "Unknown r_keeper error")
                logger.error(f"r_keeper returned application-level error: {error_msg}")
                raise Exception(f"r_keeper error: {error_msg}")
            
            return result
        except httpx.HTTPStatusError as e:
            logger.error(f"HTTTX Status Error: {e.response.text}")
            raise e
        except Exception as e:
            logger.error(f"Failed to communicate with r_keeper: {e}")
            raise e

async def get_menu_items() -> List[Dict[str, Any]]:
    if MOCK_MODE:
        return [] 
        
    xml = """<?xml version="1.0" encoding="UTF-8"?>
    <RK7Query>
      <RK7CMD CMD="GetRefData" RefName="MenuItems" OnlyActive="1" GetImages="0" WithPrices="1">
      </RK7CMD>
    </RK7Query>"""
    try:
        data = await _send_rk_query(xml)
        items = data.get("RK7Reference", {}).get("Items", {}).get("Item", [])
        if not isinstance(items, list):
            items = [items] if items else []
        return items
    except Exception:
        return []

async def get_stop_list() -> List[str]:
    if MOCK_MODE:
        return []
        
    xml = """<?xml version="1.0" encoding="UTF-8"?>
    <RK7Query>
      <RK7CMD CMD="GetStopList"/>
    </RK7Query>"""
    try:
        data = await _send_rk_query(xml)
        items = data.get("StopList", {}).get("Item", [])
        if not isinstance(items, list):
            items = [items] if items else []
        return [str(i.get("@Ident")) for i in items if i]
    except Exception:
        return []

async def get_stations() -> List[Dict[str, Any]]:
    if MOCK_MODE:
        return [{"id": "1", "name": "Мок Касса"}]
    xml = """<?xml version="1.0" encoding="UTF-8"?>
    <RK7Query>
      <RK7CMD CMD="GetRefData" RefName="Cashes">
      </RK7CMD>
    </RK7Query>"""
    try:
        data = await _send_rk_query(xml)
        items = data.get("RK7Reference", {}).get("Items", {}).get("Item", [])
        if not isinstance(items, list):
            items = [items] if items else []
        
        # return active cashes
        cashes = []
        for i in items:
            if i.get("@Status") != "rsDeleted" and i.get("@Status") != "rsInactive":
                cashes.append({
                    "id": str(i.get("@Ident", "")),
                    "code": str(i.get("@Code", "")),
                    "name": i.get("@Name", "Без имени")
                })
        return cashes
    except Exception as e:
        logger.error(f"Failed to fetch stations: {e}")
        return []

async def save_order(dishes: List[dict], table_ident: str = None, station_code: str = "4") -> str:
    # table_id usually comes from settings, but for CreateOrder we need its Code, not Ident
    # For now, we use a known Table Code (53) corresponding to the Delivery table Ident "1000625"
    table_code = "53" 
    
    if (MOCK_MODE):
        mock_id = f"PRO-AI-{uuid.uuid4().hex[:6].upper()}"
        logger.info(f"[RKEEPER MOCK] Order saved. ID: {mock_id}")
        return mock_id

    # 1. Create empty order
    create_xml = f"""<?xml version="1.0" encoding="UTF-8"?>
    <RK7Query>
      <RK7CMD CMD="CreateOrder">
        <Order>
          <Table Code="{table_code}"/>
          <Station Code="{station_code}"/>
          <Comment text="Order from Pro AI Agency"/>
          <Guests>
             <Guest Count="1"/>
          </Guests>
        </Order>
      </RK7CMD>
    </RK7Query>"""
    
    create_data = await _send_rk_query(create_xml)
    order_element = create_data.get("Order", {})
    visit = order_element.get("@visit", "")
    order_ident = order_element.get("@orderIdent", "")
    
    if not visit or not order_ident:
        raise Exception(f"Failed to extract order details after CreateOrder: {create_data}")

    # 2. Add dishes to this order via SaveOrder
    session_dishes = ""
    for d in dishes:
        ident = d['ident']
        qty = int(d['qty'] * 1000)
        price = int(d['price'] * 100)
        session_dishes += f'<Dish Ident="{ident}" Quantity="{qty}" Price="{price}"/>\n'

    save_xml = f"""<?xml version="1.0" encoding="UTF-8"?>
    <RK7Query>
      <RK7CMD CMD="SaveOrder">
        <Order visit="{visit}" orderIdent="{order_ident}">
          <Session>
            {session_dishes}
          </Session>
        </Order>
      </RK7CMD>
    </RK7Query>"""
    
    await _send_rk_query(save_xml)
    
    # Return the r_keeper internal string identifier as our RK order ID
    return f"RK-{order_ident}"
