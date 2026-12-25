// İkon kataloğu: Material Design Icons (@mdi/js, Apache 2.0 lisanslı, herkese açık ikon seti).
// BaseIcon atomu ikonları buradaki adla çizer; IconName tipi yanlış ad yazılmasını derleme anında yakalar.
import {
  mdiAccountCircleOutline, mdiAccountGroup, mdiAccountOutline, mdiAirplane, mdiAirplaneTakeoff, mdiAirplaneLanding, mdiAlertCircleOutline,
  mdiArrowLeft, mdiArrowRight, mdiBed, mdiBus, mdiCalendarMonthOutline, mdiCar, mdiCartOutline, mdiCheck, mdiCheckCircle,
  mdiChevronDown, mdiChevronLeft, mdiChevronRight, mdiChevronUp, mdiClockOutline, mdiClose, mdiCreditCardOutline, mdiDeleteOutline,
  mdiEmailOutline, mdiEyeOutline, mdiFerry, mdiFilterVariant, mdiGift, mdiHeadset, mdiHeart, mdiHeartOutline, mdiHelpCircleOutline,
  mdiHomeOutline, mdiInformationOutline, mdiLockOutline, mdiLogout, mdiMagnify, mdiMapMarkerOutline, mdiMenu, mdiMinus,
  mdiPackageVariantClosed, mdiPencilOutline, mdiPhoneOutline, mdiPlus, mdiShieldCheckOutline, mdiSortVariant, mdiStar,
  mdiStarHalfFull, mdiStarOutline, mdiSwapHorizontal, mdiTagOutline, mdiTicketPercentOutline, mdiCommentTextOutline,
  mdiCalendarSync, mdiStarCircleOutline, mdiInstagram, mdiYoutube, mdiLinkedin, mdiFacebook, mdiTrashCanOutline,
  mdiMapMarkerRadiusOutline, mdiPool, mdiWifi, mdiSilverwareForkKnife, mdiParking, mdiSpa, mdiBeach, mdiReceiptTextOutline,
  mdiChevronDoubleRight, mdiQrcode, mdiGooglePlay, mdiApple, mdiContentCopy, mdiSendOutline, mdiCalendarRange,
  mdiTag, mdiCellphone, mdiCreditCard, mdiOfficeBuildingOutline, mdiChatQuestionOutline,
  mdiCircleMultipleOutline, mdiGoogle, mdiEyeOffOutline, mdiBell, mdiPoll,
  mdiBagSuitcaseOutline, mdiAlarm, mdiAccountMultipleOutline, mdiStarFourPoints, mdiFlagOutline, mdiEvStation,
  mdiCardAccountDetailsOutline, mdiCreditCardClockOutline, mdiFileDocumentOutline, mdiSim
} from '@mdi/js'

export const icons = {
  account: mdiAccountOutline, accountCircle: mdiAccountCircleOutline, people: mdiAccountGroup,
  plane: mdiAirplane, takeoff: mdiAirplaneTakeoff, landing: mdiAirplaneLanding, bed: mdiBed, bus: mdiBus, car: mdiCar, ship: mdiFerry,
  alert: mdiAlertCircleOutline, info: mdiInformationOutline, help: mdiHelpCircleOutline,
  arrowLeft: mdiArrowLeft, arrowRight: mdiArrowRight, chevronDown: mdiChevronDown, chevronUp: mdiChevronUp, chevronLeft: mdiChevronLeft, chevronRight: mdiChevronRight,
  calendar: mdiCalendarMonthOutline, clock: mdiClockOutline, cart: mdiCartOutline, check: mdiCheck, checkCircle: mdiCheckCircle,
  close: mdiClose, card: mdiCreditCardOutline, delete: mdiDeleteOutline, trash: mdiTrashCanOutline, mail: mdiEmailOutline, eye: mdiEyeOutline,
  filter: mdiFilterVariant, sort: mdiSortVariant, gift: mdiGift, support: mdiHeadset, heart: mdiHeart, heartOutline: mdiHeartOutline,
  home: mdiHomeOutline, lock: mdiLockOutline, logout: mdiLogout, search: mdiMagnify, pin: mdiMapMarkerOutline, area: mdiMapMarkerRadiusOutline,
  menu: mdiMenu, minus: mdiMinus, plus: mdiPlus, order: mdiPackageVariantClosed, edit: mdiPencilOutline, phone: mdiPhoneOutline,
  shield: mdiShieldCheckOutline, star: mdiStar, starHalf: mdiStarHalfFull, starOutline: mdiStarOutline, swap: mdiSwapHorizontal,
  tag: mdiTagOutline, ticket: mdiTicketPercentOutline, comment: mdiCommentTextOutline, change: mdiCalendarSync, points: mdiStarCircleOutline,
  instagram: mdiInstagram, youtube: mdiYoutube, linkedin: mdiLinkedin, facebook: mdiFacebook,
  pool: mdiPool, wifi: mdiWifi, food: mdiSilverwareForkKnife, parking: mdiParking, spa: mdiSpa, beach: mdiBeach, receipt: mdiReceiptTextOutline,
  chevronDoubleRight: mdiChevronDoubleRight, qr: mdiQrcode, googlePlay: mdiGooglePlay, apple: mdiApple, copy: mdiContentCopy, send: mdiSendOutline, calendarRange: mdiCalendarRange,
  tagFilled: mdiTag, phoneMobile: mdiCellphone, cardFilled: mdiCreditCard, building: mdiOfficeBuildingOutline, faq: mdiChatQuestionOutline,
  coins: mdiCircleMultipleOutline, google: mdiGoogle, eyeOff: mdiEyeOffOutline, bellFilled: mdiBell, chart: mdiPoll,
  suitcase: mdiBagSuitcaseOutline, alarm: mdiAlarm, passengers: mdiAccountMultipleOutline, sparkle: mdiStarFourPoints, flag: mdiFlagOutline, charger: mdiEvStation,
  idCard: mdiCardAccountDetailsOutline, pointsCard: mdiCreditCardClockOutline, document: mdiFileDocumentOutline, sim: mdiSim
} as const

export type IconName = keyof typeof icons

export function isIconName(value: string): value is IconName {
  return value in icons
}
