import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, DataCard, KPICard } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
const FARMERS = [
  {id:'F001',name:'Agrifuture Farm',location:'Nasarawa State',crops:['Rice','Chilli','Cabbage'],rating:4.9,orders:8,total_spent:2592000,verified:true,cert:'GlobalG.A.P.',last_order:'Oct 14'},
  {id:'F002',name:'GreenHarvest Ltd',location:'Plateau State',crops:['Potato','Tomato','Pepper'],rating:4.7,orders:3,total_spent:356000,verified:true,cert:'NAFDAC',last_order:'Oct 10'},
  {id:'F003',name:'Benue Organic Farms',location:'Benue State',crops:['Soybean','Sesame','Cassava'],rating:4.5,orders:2,total_spent:124000,verified:false,cert:'Pending',last_order:'Sep 22'},
];
export default function BuyerFavouritesPage() {
  const { toast } = useToast();
  const [fav, setFav] = useState(FARMERS.map(f=>f.id));
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">❤️ Favourite Farmers</h1><p className="text-sm text-[rgb(var(--c-muted))]">Farmers you trust and order from regularly</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Saved Farmers" value={fav.length} icon="❤️" color="red"/>
        <KPICard title="Total Orders (from favs)" value="13" icon="📋" color="blue"/>
        <KPICard title="Total Spent" value="₦3.07M" icon="💰" color="green"/>
        <KPICard title="Verified Farmers" value={FARMERS.filter(f=>f.verified).length} icon="✅" color="teal"/>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {FARMERS.map(farmer=>(
          <DataCard key={farmer.id}>
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/20 flex items-center justify-center text-2xl">👨‍🌾</div>
              <button onClick={()=>{ setFav(f=>f.includes(farmer.id)?f.filter(x=>x!==farmer.id):[...f,farmer.id]); toast({type:'info',title:fav.includes(farmer.id)?'Removed from favourites':'Added to favourites'}); }} className={fav.includes(farmer.id)?'text-red-500 text-xl':'text-gray-300 text-xl'}>♥</button>
            </div>
            <p className="font-extrabold">{farmer.name}</p>
            <p className="text-xs text-[rgb(var(--c-muted))] mb-2">📍 {farmer.location}</p>
            <div className="flex flex-wrap gap-1 mb-3">{farmer.crops.map(c=><Badge key={c} color="green" size="xs">{c}</Badge>)}</div>
            <div className="grid grid-cols-3 gap-2 text-[9px] mb-3">
              <div className="text-center"><p className="text-[rgb(var(--c-muted))]">Rating</p><p className="font-black text-amber-500">{farmer.rating}★</p></div>
              <div className="text-center"><p className="text-[rgb(var(--c-muted))]">Orders</p><p className="font-black">{farmer.orders}</p></div>
              <div className="text-center"><p className="text-[rgb(var(--c-muted))]">Spent</p><p className="font-black text-green-600">₦{(farmer.total_spent/1000).toFixed(0)}K</p></div>
            </div>
            <div className="flex items-center justify-between mb-3">
              <Badge color={farmer.verified?'green':'amber'} size="xs">{farmer.verified?'✓ Verified':'Pending'}</Badge>
              <Badge color="blue" size="xs">{farmer.cert}</Badge>
            </div>
            <Button size="sm" className="w-full" onClick={()=>toast({type:'success',title:`Contacting ${farmer.name}…`})}>Contact & Order</Button>
          </DataCard>
        ))}
      </div>
    </div>
  );
}