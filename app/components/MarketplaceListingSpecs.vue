<template>
 <div class="mt-5">
   <h3 class="font-semibold text-lg">{{fr?'Caractéristiques':'Property details'}}</h3>
   <dl v-if="details.length" class="grid sm:grid-cols-2 gap-3 mt-3">
     <div v-for="d in details" :key="d.label" class="bg-cream-50 border border-cream-200 rounded-lg p-3 min-w-0"><dt class="text-xs text-charcoal-500">{{d.label}}</dt><dd class="text-sm font-medium break-words mt-1">{{d.value}}</dd></div>
   </dl>
   <p v-if="item.category==='land'" class="text-xs bg-cream-50 p-3 mt-4 rounded-lg">{{fr?'Les informations sur les titres et documents sont déclarées par le vendeur, non une garantie de propriété.':'Title and document information is seller-declared, not a guarantee of ownership.'}}</p>
   <p v-if="item.rental_terms" class="text-sm whitespace-pre-wrap mt-4"><strong>{{fr?'Conditions : ':'Rental conditions: '}}</strong>{{item.rental_terms}}</p>
 </div>
</template>
<script setup>
import {money} from '~/utils/marketplace'
const props=defineProps({item:{type:Object,required:true}})
const {locale}=useI18n(),fr=computed(()=>locale.value==='fr')
const details=computed(()=>{
 const a=props.item,out=[]
 const add=(en,fp,v)=>{if(v!==null&&v!==undefined&&v!=='')out.push({label:fr.value?fp:en,value:v})}
 add('Area','Surface',a.area?a.area+' m²':null)
 if(a.category==='land'&&a.area)add('Price per m²','Prix au m²',money(a.price/a.area,locale.value))
 add('Bedrooms','Chambres',a.bedrooms);add('Bathrooms','Salles de bain',a.bathrooms);add('Maximum guests','Voyageurs maximum',a.max_guests)
 add('Furnishing','Ameublement',({furnished:fr.value?'Meublé':'Furnished',unfurnished:fr.value?'Non meublé':'Unfurnished',partial:fr.value?'Partiellement meublé':'Partly furnished'})[a.furnished])
 add('Division','Département',a.division);add('Subdivision','Arrondissement',a.subdivision);add('Public landmark','Repère public',a.landmark)
 if(a.negotiable)add('Price','Prix',fr.value?'Négociable':'Negotiable')
 if(a.category==='rent'){
  add('Advance (months)','Avance (mois)',a.advance_months);add('Deposit','Caution',a.deposit!=null?money(a.deposit,locale.value):null);add('Agency fee','Frais d’agence',a.agency_fee!=null?money(a.agency_fee,locale.value):null)
 }
 if(a.category==='land'){
  add('Land title (declared)','Titre foncier (déclaré)',({unspecified:fr.value?'Non précisé':'Unspecified',declared_available:fr.value?'Déclaré disponible':'Declared available',not_available:fr.value?'Non disponible':'Unavailable'})[a.land_title])
  add('Documents (declared)','Documents (déclarés)',({available:fr.value?'Déclarés disponibles':'Declared available',unavailable:fr.value?'Non disponibles':'Unavailable'})[a.ownership_documents])
  add('Dimensions','Dimensions',a.plot_dimensions);add('Road access','Accès routier',a.road_access);add('Electricity','Électricité',a.electricity);add('Water','Eau',a.water);add('Topography','Topographie',a.topography);add('Infrastructure','Infrastructures',a.nearby_infrastructure)
 }
 return out
})
</script>
