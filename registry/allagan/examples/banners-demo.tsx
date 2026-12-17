import {
  Banner,
  BannerEmblem,
  BannerRule,
  BannerSubtitle,
  BannerTitle,
} from "@/registry/allagan/ui/banners"

export default function BannersDemo() {
  return (
    <div className="flex flex-col items-center gap-16 py-6">
      <Banner variant="location">
        <BannerSubtitle>La Noscea</BannerSubtitle>
        <BannerRule />
        <BannerTitle>Sastasha</BannerTitle>
      </Banner>
      <Banner variant="quest" className="text-[2.75rem]">
        <BannerEmblem />
        <BannerTitle>Quest Accepted</BannerTitle>
        <BannerRule />
      </Banner>
      <Banner variant="quest" className="text-[2.75rem]">
        <BannerEmblem />
        <BannerTitle>Quest Complete</BannerTitle>
        <BannerRule />
      </Banner>
    </div>
  )
}
