import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLinkedin, faSquareGithub, faSquareXTwitter } from '@fortawesome/free-brands-svg-icons';

import Home from '@/client/components/HomePage';
import ParticleScripts from '@/client/components/ParticleScripts';
import siteConfig from '@/client/site.config';
import { ListItemProps } from '@/client/types/ListItemProps';
import { ITEM_ICON_CLASSES_SHORT, TOOLTIP_POSITION } from '@/client/constants/iconClasses';

const listItems: ListItemProps[] = [
  {
    item: {
      id: 'linkedin',
      icon: <FontAwesomeIcon icon={faLinkedin} className={ITEM_ICON_CLASSES_SHORT} />,
      uri: siteConfig.social.linkedin,
      openInNewTab: true
    },
    tooltipText: 'LinkedIn',
    tooltipPosition: TOOLTIP_POSITION
  },
  {
    item: {
      id: 'github',
      icon: <FontAwesomeIcon icon={faSquareGithub} className={ITEM_ICON_CLASSES_SHORT} />,
      uri: siteConfig.social.github,
      openInNewTab: true
    },
    tooltipText: 'GitHub',
    tooltipPosition: TOOLTIP_POSITION
  },
  {
    item: {
      id: 'twitter',
      icon: <FontAwesomeIcon icon={faSquareXTwitter} className={ITEM_ICON_CLASSES_SHORT} />,
      uri: siteConfig.social.twitter,
      openInNewTab: true
    },
    tooltipText: 'X',
    tooltipPosition: TOOLTIP_POSITION
  },
];

export default function App() {
  return (
    <>
      <ParticleScripts />
      <div id="container">
        <Home
          title={siteConfig.name}
          subtitle={siteConfig.tagline}
          focus={siteConfig.focus}
          list={listItems}
        />
      </div>
    </>
  );
}
