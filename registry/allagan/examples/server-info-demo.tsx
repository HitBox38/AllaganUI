import {
  ServerInfo,
  ServerInfoClock,
  ServerInfoConnection,
  ServerInfoMail,
  ServerInfoWorld,
} from "@/registry/allagan/ui/server-info"

export default function ServerInfoDemo() {
  return (
    <div className="flex flex-col items-end gap-10">
      {/* The Gridania HUD: home world, one letter, the connection fan and local time. */}
      <ServerInfo>
        <ServerInfoWorld>Balmung</ServerInfoWorld>
        <ServerInfoMail count={1} />
        <ServerInfoConnection />
        <ServerInfoClock kind="LT">9:46 p.m.</ServerInfoClock>
      </ServerInfo>
      {/* All three clocks, from an alliance raid HUD: Eorzea, local and server time. */}
      <ServerInfo>
        <ServerInfoConnection />
        <ServerInfoClock kind="ET">11:25 a.m.</ServerInfoClock>
        <ServerInfoClock kind="LT">4:53 p.m.</ServerInfoClock>
        <ServerInfoClock kind="ST">3:53 p.m.</ServerInfoClock>
      </ServerInfo>
      {/* The close-up from the clock guide. */}
      <ServerInfo className="self-center text-[1.625rem]">
        <ServerInfoClock kind="LT">5:51 p.m.</ServerInfoClock>
      </ServerInfo>
    </div>
  )
}
