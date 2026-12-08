/**
 * Coordinate space matching the master 16:9 illustration (Untitled Design (4).png).
 * All hotspot SVG path coordinates are authored in this native 2717x1529 space
 * so they remain locked 1:1 with the artwork at every viewport scale.
 */
export const ROOM_DIMENSIONS = {
  width: 2717,
  height: 1529,
};

/**
 * Interactive object-to-section mapping for the byT room homepage.
 * Render order matters: smaller adjacent targets (such as `contact`) sit after
 * larger neighboring targets (`about`) so they always win hit-testing.
 */
export const ROOM_HOTSPOTS = [
  {
    id: 'projects',
    index: '01',
    label: 'Projects',
    objectName: 'Laptop',
    shapeType: 'polygon',
    hitPath: 'M 633 244 L 638 237 L 823 207 L 831 210 L 854 281 L 851 285 L 858 291 L 881 404 L 873 416 L 697 442 L 684 434 L 667 321 L 670 317 L 665 312 Z',
    visualPath: 'M 633 244 L 638 237 L 823 207 L 831 210 L 854 281 L 851 285 L 858 291 L 881 404 L 873 416 L 697 442 L 684 434 L 667 321 L 670 317 L 665 312 Z',
    overlayBox: { x: 627, y: 201, width: 260, height: 247 },
    labelAnchor: { x: 874, y: 236, placement: 'right' },
  },
  {
    id: 'education-experience',
    index: '02',
    label: 'Education & Experience',
    objectName: 'Study Notebook',
    shapeType: 'polygon',
    hitPath: 'M 416 413 L 417 425 L 454 502 L 458 508 L 466 505 L 530 479 L 605 450 L 602 445 L 604 441 L 557 353 L 495 377 L 491 383 L 480 383 L 462 392 Z',
    visualPath: 'M 416 413 L 417 425 L 454 502 L 458 508 L 466 505 L 530 479 L 605 450 L 602 445 L 604 441 L 557 353 L 495 377 L 491 383 L 480 383 L 462 392 Z',
    overlayBox: { x: 410, y: 347, width: 201, height: 167 },
    labelAnchor: { x: 500, y: 334, placement: 'top' },
  },
  {
    id: 'skills',
    index: '03',
    label: 'Skills',
    objectName: 'Circuit Board',
    shapeType: 'polygon',
    hitPath: 'M 498 612 L 484 761 L 491 764 L 599 771 L 608 772 L 619 627 L 615 618 Z',
    visualPath: 'M 498 612 L 484 761 L 491 764 L 599 771 L 608 772 L 619 627 L 615 618 Z',
    overlayBox: { x: 478, y: 606, width: 147, height: 172 },
    labelAnchor: { x: 638, y: 678, placement: 'right' },
  },
  {
    id: 'certifications',
    index: '04',
    label: 'Certifications',
    objectName: 'Certificates',
    shapeType: 'compound-trapezoid',
    hitPath: 'M 257 498 L 270 492 L 357 533 L 357 697 L 351 703 L 265 691 L 258 683 Z M 259 735 L 262 730 L 357 738 L 359 903 L 355 913 L 268 929 L 260 919 Z',
    visualPath: 'M 257 498 L 270 492 L 357 533 L 357 697 L 351 703 L 265 691 L 258 683 Z M 259 735 L 262 730 L 357 738 L 359 903 L 355 913 L 268 929 L 260 919 Z',
    overlayBox: { x: 251, y: 486, width: 114, height: 449 },
    labelAnchor: { x: 374, y: 712, placement: 'right' },
  },
  {
    id: 'about',
    index: '05',
    label: 'About Me',
    objectName: 'Sleeping Character',
    shapeType: 'organic-path',
    hitPath: 'M 1795 608 L 1819 571 L 1841 537 L 1872 504 L 1892 492 L 1906 492 L 1916 482 L 1915 477 L 1906 484 L 1910 476 L 1909 472 L 1913 468 L 1912 446 L 1908 448 L 1908 452 L 1909 441 L 1915 428 L 1909 428 L 1906 433 L 1911 423 L 1919 417 L 1923 413 L 1922 410 L 1915 412 L 1914 412 L 1920 408 L 1930 402 L 1946 398 L 1946 393 L 1933 395 L 1937 392 L 1950 391 L 1963 393 L 1966 394 L 1960 387 L 1952 383 L 1966 386 L 1970 392 L 1972 395 L 1975 391 L 1983 386 L 1997 386 L 1991 388 L 1988 392 L 1995 392 L 2005 397 L 2014 401 L 2017 403 L 2017 408 L 2024 410 L 2031 412 L 2040 419 L 2027 414 L 2035 422 L 2042 425 L 2049 425 L 2054 421 L 2050 426 L 2038 429 L 2048 435 L 2052 443 L 2061 449 L 2051 448 L 2053 453 L 2060 468 L 2059 477 L 2050 459 L 2052 472 L 2053 481 L 2052 487 L 2047 479 L 2045 483 L 2042 494 L 2036 498 L 2022 501 L 2014 505 L 2010 509 L 2011 520 L 2008 523 L 2000 522 L 1983 532 L 1970 538 L 1961 527 L 1955 532 L 1959 550 L 1965 573 L 1971 592 L 1965 595 L 1978 624 L 1998 604 L 2002 591 L 1998 570 L 2002 561 L 2016 554 L 2028 556 L 2042 565 L 2046 575 L 2042 587 L 2034 600 L 2026 610 L 2016 640 L 2001 668 L 1984 688 L 1980 694 L 1967 689 L 1948 659 L 1926 625 L 1921 613 L 1910 618 L 1903 602 L 1886 606 L 1854 601 L 1810 604 Z',
    visualPath: 'M 1795 608 L 1819 571 L 1841 537 L 1872 504 L 1892 492 L 1906 492 L 1916 482 L 1915 477 L 1906 484 L 1910 476 L 1909 472 L 1913 468 L 1912 446 L 1908 448 L 1908 452 L 1909 441 L 1915 428 L 1909 428 L 1906 433 L 1911 423 L 1919 417 L 1923 413 L 1922 410 L 1915 412 L 1914 412 L 1920 408 L 1930 402 L 1946 398 L 1946 393 L 1933 395 L 1937 392 L 1950 391 L 1963 393 L 1966 394 L 1960 387 L 1952 383 L 1966 386 L 1970 392 L 1972 395 L 1975 391 L 1983 386 L 1997 386 L 1991 388 L 1988 392 L 1995 392 L 2005 397 L 2014 401 L 2017 403 L 2017 408 L 2024 410 L 2031 412 L 2040 419 L 2027 414 L 2035 422 L 2042 425 L 2049 425 L 2054 421 L 2050 426 L 2038 429 L 2048 435 L 2052 443 L 2061 449 L 2051 448 L 2053 453 L 2060 468 L 2059 477 L 2050 459 L 2052 472 L 2053 481 L 2052 487 L 2047 479 L 2045 483 L 2042 494 L 2036 498 L 2022 501 L 2014 505 L 2010 509 L 2011 520 L 2008 523 L 2000 522 L 1983 532 L 1970 538 L 1961 527 L 1955 532 L 1959 550 L 1965 573 L 1971 592 L 1965 595 L 1978 624 L 1998 604 L 2002 591 L 1998 570 L 2002 561 L 2016 554 L 2028 556 L 2042 565 L 2046 575 L 2042 587 L 2034 600 L 2026 610 L 2016 640 L 2001 668 L 1984 688 L 1980 694 L 1967 689 L 1948 659 L 1926 625 L 1921 613 L 1910 618 L 1903 602 L 1886 606 L 1854 601 L 1810 604 Z',
    overlayBox: { x: 1789, y: 377, width: 278, height: 323 },
    labelAnchor: { x: 1965, y: 356, placement: 'top' },
  },
  {
    id: 'contact',
    index: '06',
    label: 'Contact',
    objectName: 'Phone',
    shapeType: 'tilted-rectangle',
    hitPath: 'M 2062 635 L 2091 577 L 2125 587 L 2127 596 L 2100 650 L 2094 652 L 2064 640 Z',
    visualPath: 'M 2062 635 L 2091 577 L 2125 587 L 2127 596 L 2100 650 L 2094 652 L 2064 640 Z',
    overlayBox: { x: 2056, y: 571, width: 77, height: 87 },
    labelAnchor: { x: 2110, y: 558, placement: 'top' },
  },
  {
    id: 'music',
    index: '07',
    label: 'Music',
    objectName: 'iPod',
    shapeType: 'tilted-rectangle',
    hitPath: 'M 1440 1148 L 1477 1155 L 1462 1226 L 1423 1216 Z',
    visualPath: 'M 1440 1148 L 1477 1155 L 1462 1226 L 1423 1216 Z',
    overlayBox: { x: 1417, y: 1142, width: 66, height: 90 },
    labelAnchor: { x: 1412, y: 1180, placement: 'left' },
  },
];
