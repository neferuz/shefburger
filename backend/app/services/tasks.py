import asyncio
from typing import List
from datetime import datetime
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.database import AsyncSessionLocal
from app.models import models
from app.services import rkeeper

async def sync_menu_task():
    print(">>> [SYNC] Starting menu sync from r_keeper...")
    try:
        items = await rkeeper.get_menu_items()
        
        if not items:
            print(">>> [SYNC] No items found in r_keeper response. Check connection or Mock mode.")
            return

        print(f">>> [SYNC] Received {len(items)} items. Updating database...")
        
        async with AsyncSessionLocal() as session:
            for item in items:
                try:
                    # RK7 identifiers and fields
                    ident = int(item.get("@Ident", 0))
                    if not ident: continue
                    
                    name = item.get("@Name", "Unknown")
                    # Prices in RK are usually in kopecks (cents)
                    price_raw = item.get("@Price", 0)
                    price = float(price_raw) / 100.0 if str(price_raw).isdigit() else 0.0
                    
                    status = item.get("@Status", "0")
                    # Usually status "1" or "3" means active, varies by setup
                    is_active = status in ["1", "3", "Ok"] 
                    
                    parent = item.get("@MainParentIdent")
                    category = int(parent) if parent and str(parent).isdigit() else None
                    
                    # Update or Create cache entry
                    res = await session.execute(
                        select(models.MenuCacheItem).where(models.MenuCacheItem.ident == ident)
                    )
                    db_item = res.scalars().first()
                    
                    if not db_item:
                        db_item = models.MenuCacheItem(ident=ident)
                        session.add(db_item)
                        print(f"  + New dish: {name} (ID: {ident})")
                    
                    db_item.name = name
                    db_item.price = price
                    db_item.category_ident = category
                    db_item.is_active = is_active
                    db_item.updated_at = datetime.utcnow()
                except Exception as item_err:
                    print(f"  ! Error processing item: {item_err}")
                    continue
                    
            await session.commit()
            print(">>> [SYNC] Menu sync completed successfully.")
            
    except Exception as e:
        print(f">>> [SYNC] Global failure during menu sync: {e}")

async def sync_stop_list_task():
    print(">>> [SYNC] Starting stop-list sync...")
    try:
        stop_list = await rkeeper.get_stop_list()
        async with AsyncSessionLocal() as session:
            # Mark items as inactive if they are in stop list
            res = await session.execute(select(models.MenuCacheItem))
            all_items = res.scalars().all()
            
            for db_item in all_items:
                is_stopped = str(db_item.ident) in stop_list
                db_item.is_active = not is_stopped
                
            await session.commit()
            print(f">>> [SYNC] Stop-list sync done. {len(stop_list)} items restricted.")
    except Exception as e:
        print(f">>> [SYNC] Stop-list sync failed: {e}")
