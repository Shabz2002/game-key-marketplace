import BannerSlider from '../components/BannerSlider'
import ProductBlock from '../components/ProductBlock'

export default function HomePage() {
  return (
    <div>
      <BannerSlider />
      <ProductBlock title="Best sellers" endpoint="/home/best-sellers" seeAllTo="/store" />
      <ProductBlock title="Deals" endpoint="/home/deals" seeAllTo="/store?sort=price_asc" />
    </div>
  )
}