import React from "react";

/*
  Flat drawing of the full-stack machine (StackMachine.jsx) at rest, with the
  response already on screen. Shown while the 3D scene loads, for
  prefers-reduced-motion, and when WebGL is missing or fails.
*/
const LIME = "#C6F24E";
const COBALT = "#3654FF";
const COBALT_TOP = "#6A80FF";
const TANGERINE = "#FF6B2C";
const CREAM = "#FFFDF6";
const INK = "#121212";

const TEXT = {
  fill: CREAM,
  stroke: "none",
  fontFamily: "Anton, Impact, sans-serif",
  fontSize: 29,
};

const TEETH = Array.from({ length: 9 }, (_, i) => i * 40);
const Gear = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    {TEETH.map((a) => (
      <path key={a} d="M-10 -38 L-7 -53 H7 L10 -38 Z" fill={LIME} transform={`rotate(${a})`} />
    ))}
    <circle r="40" fill={LIME} stroke="none" />
    <circle r="12" fill={INK} stroke="none" />
  </g>
);

const MachineFallback = ({ className = "" }) => (
  <svg viewBox="230 278 990 490" className={className} aria-hidden="true">
    <clipPath id="hero-drum">
      <path d="M884 400 L881 566 A94 24 0 0 0 1064 568 L1081 400 Z" />
    </clipPath>
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      {/* hard shadows */}
      <path d="M290 764 L290 735 L640 690 L672 710 Z M684 708 L668 690 L895 655 L932 673 Z M942 671 L925 652 L1125 620 L1158 641 Z" fill={INK} stroke="none" />

      {/* DATA plinth */}
      <path d="M868 590 L905 654 Q908 660 916 658 L1116 627 Q1124 626 1125 618 L1128 596 Q1129 588 1122 584 L1060 550 Z" fill={COBALT} />
      <path d="M868 590 L896 625 Q900 630 908 629 L1126 592 L1060 551 Z" fill={COBALT_TOP} stroke="none" />
      <text {...TEXT} transform="matrix(.98 -.14 -.1 1 944 643)">DATA</text>

      {/* database */}
      <path d="M884 400 L881 566 A94 24 0 0 0 1064 568 L1081 400 Z" fill={LIME} />
      <path d="M884 400 L881 566 Q900 583 930 589 L936 424 Q900 415 884 400 Z" fill="#83A033" stroke="none" />
      <g fill="none" clipPath="url(#hero-drum)">
        <path d="M884 434 A98 24 0 0 0 1077 436" strokeWidth="18" strokeLinecap="butt" />
        <path d="M883 460 A98 24 0 0 0 1075 462" />
        <path d="M882 494 A96 24 0 0 0 1072 496" strokeWidth="18" strokeLinecap="butt" />
        <path d="M882 518 A96 24 0 0 0 1069 520" />
        <path d="M881 550 A94 24 0 0 0 1066 552" strokeWidth="17" strokeLinecap="butt" />
      </g>
      <path d="M884 400 L881 566 A94 24 0 0 0 1064 568 L1081 400 Z" fill="none" />
      <ellipse cx="983" cy="399" rx="98" ry="20" fill="#D5F67C" />
      <ellipse cx="983" cy="396" rx="66" ry="14" fill={CREAM} />

      {/* API plinth */}
      <path d="M622 610 L650 684 Q654 693 664 691 L888 659 Q897 657 897 648 L899 616 Q899 608 893 603 L850 566 Z" fill={COBALT} />
      <path d="M622 610 L646 648 Q650 654 658 653 L896 615 L850 568 Z" fill={COBALT_TOP} stroke="none" />
      <text {...TEXT} transform="matrix(.98 -.12 -.02 1 692 677)">API</text>

      {/* clerk */}
      <Gear x={644} y={412} />
      <Gear x={831} y={392} />
      <path d="M657 470 H795 V560 L657 578 Z" fill={TANGERINE} />
      <path d="M694 497 L771 490 M694 517 L771 510 M694 537 L771 530" strokeWidth="6" strokeLinecap="butt" />
      <path d="M718 490 L786 484 L780 494 L728 498 Z" fill={LIME} />
      <path d="M672 361 L795 354 Q806 353 815 360 L842 378 Q850 384 849 394 L845 462 Q844 476 830 478 L706 492 Q694 493 686 486 L664 466 Q656 459 656 448 L657 378 Q658 362 672 361 Z" fill={TANGERINE} />
      <path d="M660 372 L684 392 L692 488 L664 466 Q656 459 656 448 Z" fill="#A8471D" stroke="none" />
      <path d="M676 364 L795 357 Q806 356 813 362 L838 379 L694 394 L668 372 Z" fill="#FF9163" stroke="none" />
      <path d="M699 402 L834 393 Q839 393 838 398 L836 459 Q836 464 831 464 L700 475 Q696 475 696 470 L695 407 Q695 402 699 402 Z" fill={CREAM} />
      <g stroke="none" fill={INK}>
        <ellipse cx="740" cy="429" rx="13" ry="14" />
        <ellipse cx="799" cy="425" rx="13" ry="14" />
        <circle cx="744" cy="423" r="4.5" fill={CREAM} />
        <circle cx="803" cy="419" r="4.5" fill={CREAM} />
      </g>
      <path d="M758 451 Q762 461 770 460 Q779 459 780 449" fill="none" strokeWidth="5" />

      {/* track */}
      <path d="M856 541 L886 536 L906 550 V575 L878 582 L866 566 Z" fill={CREAM} />
      <path d="M620 567 L848 540 L865 550 L866 583 L640 609 Q636 610 634 606 L622 576 Z" fill={CREAM} />
      <path d="M628 566 L846 542 L856 549 L636 575 Z" fill={INK} stroke="none" />

      {/* UI plinth */}
      <path d="M268 610 L255 698 L261 738 Q263 748 273 747 L628 698 Q639 696 639 686 V662 Q639 654 634 648 L590 580 Z" fill={COBALT} />
      <path d="M270 610 L260 690 Q261 700 270 699 L636 652 L590 582 Z" fill={COBALT_TOP} stroke="none" />
      <text {...TEXT} fontSize="33" transform="matrix(.98 -.12 -.02 1 313 726)">UI</text>
      <path d="M566 588 L610 580 L622 588 V610 L578 616 Z" fill={CREAM} />

      {/* browser */}
      <path d="M356 606 L524 588 L541 630 L359 652 Z" fill={CREAM} />
      <path d="M393 600 L494 590 L497 608 L396 620 Z" fill={CREAM} />
      <path d="M256 364 L586 349 Q599 349 600 362 L607 566 Q607 577 596 578 L284 614 Q273 615 271 604 L242 380 Q241 365 256 364 Z" fill={CREAM} />
      <path d="M256 364 L586 349 Q599 349 600 362 L601 394 L248 412 L242 380 Q241 365 256 364 Z" fill={LIME} />
      <circle cx="275" cy="392" r="11" fill={TANGERINE} strokeWidth="3" />
      <circle cx="303" cy="391" r="11" fill={CREAM} strokeWidth="3" />
      <circle cx="331" cy="390" r="11" fill={COBALT} strokeWidth="3" />
      <path d="M385 376 L576 366 L577 388 L386 398 Z" fill={CREAM} strokeWidth="3" />
      <path d="M274 429 L418 419 L428 539 L289 551 Z" fill={COBALT} />
      <circle cx="380" cy="459" r="23" fill={TANGERINE} strokeWidth="3" />
      <path d="M284 503 Q322 540 348 508 Q376 474 425 511 L427 538 L289 550 Z" fill={LIME} strokeWidth="3" />
      <path d="M446 435 L579 427 M448 463 L561 455 M450 491 L574 481" strokeWidth="15" strokeLinecap="butt" />
      <path d="M462 526 L582 516 Q591 515 592 524 L593 548 Q593 556 585 557 L467 570 Q458 571 456 562 L453 536 Q453 527 462 526 Z" fill={COBALT} strokeWidth="3.5" />
      <text {...TEXT} fontSize="24" transform="matrix(.98 -.09 0 1 500 555)">SEND</text>
      <path d="M568 494 L625 539 L602 542 L615 566 L601 572 L589 548 L574 564 Z" fill={TANGERINE} />
    </g>
  </svg>
);

export default MachineFallback;
