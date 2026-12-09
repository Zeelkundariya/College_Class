import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {

  return (
<>
      <div className="main">
        <div className="autoscroll">
            <marquee behavior="scroll" direction="left" loop="infinite">
                <div className="scrollauto">
                    <div className="circle"><img src="https://freesvg.org/img/1537793781.png" alt=""/></div>
                    <div className="text">HOLIDAY SALE | 30% OFF SITEWIDE + 50% OFF LAST CALL</div>
                    <div className="circle"><img src="https://freesvg.org/img/1537793781.png" alt=""/></div>
                    <div className="text">HOLIDAY SALE | 30% OFF SITEWIDE + 50% OFF LAST CALL</div>
                    <div className="circle"><img src="https://freesvg.org/img/1537793781.png" alt=""/></div>
                    <div className="text">HOLIDAY SALE | 30% OFF SITEWIDE + 50% OFF LAST CALL</div>
                    <div className="circle"><img src="https://freesvg.org/img/1537793781.png" alt=""/></div>
                    <div className="text">HOLIDAY SALE | 30% OFF SITEWIDE + 50% OFF LAST CALL</div>
                    <div className="circle"><img src="https://freesvg.org/img/1537793781.png" alt=""/></div>
                    <div className="text">HOLIDAY SALE | 30% OFF SITEWIDE + 50% OFF LAST CALL</div>
                </div>
            </marquee>
        </div>

        <div className="videomain">
            <div className="video">
                <video
                    src="https://westernrise.com/cdn/shop/videos/c/vp/9cc3d6a8e3fc45c594e7626436607c0e/9cc3d6a8e3fc45c594e7626436607c0e.HD-1080p-2.5Mbps-53309908.mp4?v=0"
                    autoplay muted loop></video>
            </div>
            <div className="navtypeonvideo">
                <div class="leftnav">
                    <div class="shop"><a href="index2.html">Shop</a>





                        <div class="wrapmainshop">
                            <div class="mainshop">
                                <div class="leftshop">
                                    <div class="escape">Escape the routine</div>
                                    <div class="lightweight">Lightweight. Durable. Packs Small.</div>
                                    <div class="featurerow">
                                        <div class="featureelement">
                                            <div class="featured">Featured</div>
                                            <div class="allfeat">New</div>
                                            <div class="allfeat">Best Seller</div>
                                            <div class="allfeat">The Archive</div>
                                            <div class="allfeat">GIft Card</div>
                                        </div>
                                        <div class="featureelement">
                                            <div class="featured">Categories</div>
                                            <div class="allfeat">Bags</div>
                                            <div class="allfeat">Tops</div>
                                            <div class="allfeat">Bottoms</div>
                                            <div class="allfeat">Outwear</div>
                                            <div class="allfeat">Accessories</div>
                                        </div>
                                        <div class="featureelement">
                                            <div class="featured">Material</div>
                                            <div class="allfeat">Travel Cotton</div>
                                            <div class="allfeat">Travel Merino Wool</div>
                                            <div class="allfeat">Evolution Collection</div>
                                        </div>
                                    </div>
                                </div>
                                <div class="rightshop">
                                    <div class="firstimg">
                                        <img src="https://westernrise.com/cdn/shop/files/3_1_1.jpg?v=1755557461&width=1000"
                                            alt=""/>
                                        <img src="https://westernrise.com/cdn/shop/files/402A6492.jpg?v=1755557293&width=1000"
                                            alt=""/>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>




                    <div class="explore"><a href="">Explore</a>


                        <div class="wrapmainexplore">
                            <div class="mainshop">
                                <div class="leftshop">
                                    <div class="escape">Escape the routine</div>
                                    <div class="lightweight">Lightweight. Durable. Packs Small.</div>

                                    <div class="allfeat">About</div>
                                    <div class="allfeat">Manifesto</div>
                                    <div class="allfeat">Journal</div>
                                    <div class="allfeat">Lost & Found</div>
                                    <div class="allfeat">No Return Flight</div>

                                </div>
                                <div class="rightshop">
                                    <div class="firstimg">
                                        <img src="https://westernrise.com/cdn/shop/files/3_1_1.jpg?v=1755557461&width=1000"
                                            alt=""/>
                                        <img src="https://westernrise.com/cdn/shop/files/402A6492.jpg?v=1755557293&width=1000"
                                            alt=""/>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>




                    <div class="support"><a href="index3.html">Support</a>

                        <div class="wrapmainsupport">
                            <div class="mainshop">
                                <div class="leftshop">
                                    <div class="escape">Escape the routine</div>
                                    <div class="lightweight">Lightweight. Durable. Packs Small.</div>

                                    <div class="allfeat">Customer Support</div>
                                    <div class="allfeat">FAQ</div>
                                    <div class="allfeat">Start a Return</div>
                                    <div class="allfeat">Privacy Policy</div>

                                </div>
                                <div class="rightshop">
                                    <div class="firstimg">
                                        <img src="https://westernrise.com/cdn/shop/files/3_1_1.jpg?v=1755557461&width=1000"
                                            alt=""/>
                                        <img src="https://westernrise.com/cdn/shop/files/402A6492.jpg?v=1755557293&width=1000"
                                            alt=""/>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="middlelogonav">
                    <img src="https://westernrise.com/cdn/shop/files/logo-white.svg?v=1691760370&width=256" alt=""/>
                </div>
                <div class="lastnav">
                    <div class="inr">
                        <div class="inrtext">INR ₹</div>
                        <div class="downarrow">
                            <img src="https://nest-platform-assets.porter.in/Arrow_icon_6bd83d3c9e.svg" alt=""/>
                        </div>
                    </div>
                    <div class="searchicon">
                        <img src="https://img.icons8.com/ios_filled/512/FFFFFF/search--v4.png" alt=""/>
                    </div>
                    <div class="searchicon">
                        <img src="https://www.iconpacks.net/icons/2/free-user-icon-3296-thumb.png" alt=""/>
                    </div>
                </div>
            </div>


            <div class="holidaysale">
                <div class="leftholi">
                    <div class="holitext">HOLIDAY SALE</div>
                    <div class="smallholitext">30% OFF SITEWIDE + 50% OFF LAST CALL</div>
                </div>
                <div class="rightholi">
                    <div class="shopholi"><u><a href="index2.html">SHOP NOW</a></u></div>
                </div>
            </div>
        </div>


        <div class="othercontent1">
            <div class="othercont1row">
                <div class="othercont1element">
                    <div class="upperimg">
                        <div class="img"></div>
                    </div>
                </div>
            </div>
        </div>

        <div class="othercontent2">
            <div class="clothsrow">
                <div class="clothelement">
                    <div class="pantimg1">
                    </div>
                    <div class="vertical">
                        <div class="thirty">
                            30% OFF
                        </div>
                        <div class="new">
                            NEW
                        </div>
                    </div>
                    <div class="pantname">
                        Evolution Pant Classic
                    </div>
                    <div class="pricepant">
                        <div class="realprice">Rs. 8,200</div>
                        <div class="delprice"><del>Rs. 11,700</del></div>
                    </div>
                    <div class="differentcolors">
                        <div class="presentcolor">
                            <div class="fillpresent"></div>
                        </div>
                        <div class="othercolor1"></div>
                        <div class="othercolor2"></div>
                        <div class="othercolor3"></div>
                        <div class="othercolor4"></div>
                        <div class="othercolor5"></div>
                        <div class="othercolor6"></div>
                    </div>
                </div>
                <div class="clothelement">
                    <div class="pantimg2">
                    </div>
                    <div class="vertical">
                        <div class="thirty">
                            30% OFF
                        </div>
                        <div class="new">
                            NEW
                        </div>
                    </div>
                    <div class="pantname">
                        Evolution Shorts
                    </div>
                    <div class="pricepant">
                        <div class="realprice">Rs. 6,300</div>
                        <div class="delprice"><del>Rs. 9,000</del></div>
                    </div>
                    <div class="differentcolors">
                        <div class="presentcolor">
                            <div class="fillpresent"></div>
                        </div>
                        <div class="othercolor1"></div>
                        <div class="othercolor3"></div>
                        <div class="othercolor5"></div>
                    </div>
                </div>
                <div class="clothelement">
                    <div class="pantimg3">
                    </div>
                    <div class="vertical">
                        <div class="thirty">
                            30% OFF
                        </div>
                        <div class="new">
                            NEW
                        </div>
                    </div>
                    <div class="pantname">
                        Ventra™ Shorts
                    </div>
                    <div class="pricepant">
                        <div class="realprice">Rs. 6,300</div>
                        <div class="delprice"><del>Rs. 9,000</del></div>
                    </div>
                    <div class="differentcolors">
                        <div class="presentcolor">
                            <div class="fillpresent"></div>
                        </div>
                        <div class="othercolor3"></div>
                    </div>
                </div>
                <div class="clothelement">
                    <div class="pantimg4">
                    </div>
                    <div class="vertical">
                        <div class="thirty">
                            30% OFF
                        </div>
                        <div class="new">
                            NEW
                        </div>
                    </div>
                    <div class="pantname">
                        Limitless Shirt
                    </div>
                    <div class="pricepant">
                        <div class="realprice">Rs. 9,500</div>
                        <div class="delprice"><del>Rs. 13,500</del></div>
                    </div>
                    <div class="differentcolors">
                        <div class="presentcolor">
                            <div class="fillpresent"></div>
                        </div>
                        <div class="othercolor1"></div>
                        <div class="othercolor5"></div>
                        <div class="othercolor6"></div>
                    </div>
                </div>
                <div class="clothelement">
                    <div class="pantimg5">
                    </div>
                    <div class="vertical">
                        <div class="thirty">
                            30% OFF
                        </div>
                        <div class="new">
                            NEW
                        </div>
                    </div>
                    <div class="pantname">
                        LocationX™ Tee Regular
                    </div>
                    <div class="pricepant">
                        <div class="realprice">Rs. 3,500</div>
                        <div class="delprice"><del>Rs. 5,000</del></div>
                    </div>
                    <div class="differentcolors">
                        <div class="presentcolor">
                            <div class="fillpresent"></div>
                        </div>
                        <div class="othercolor1"></div>
                        <div class="othercolor2"></div>
                        <div class="othercolor3"></div>
                        <div class="othercolor4"></div>
                        <div class="othercolor5"></div>
                        <div class="othercolor6"></div>
                    </div>
                </div>
                <div class="clothelement">
                    <div class="pantimg6">
                    </div>
                    <div class="vertical">
                        <div class="thirty">
                            30% OFF
                        </div>
                        <div class="new">
                            NEW
                        </div>
                    </div>
                    <div class="pantname">
                        Limitless Short Sleeve Shirt
                    </div>
                    <div class="pricepant">
                        <div class="realprice">Rs. 8,200</div>
                        <div class="delprice"><del>Rs. 11,700</del></div>
                    </div>
                    <div class="differentcolors">
                        <div class="presentcolor">
                            <div class="fillpresent"></div>
                        </div>
                        <div class="othercolor1"></div>
                        <div class="othercolor2"></div>
                        <div class="othercolor3"></div>
                    </div>
                </div>
            </div>

            <div class="viewall">VIEW ALL</div>
            </div>


                <div class="main2img">
                    <div class="noreturnimg">
                        <img src="https://cdn.shopify.com/s/files/1/0696/1303/files/Magazine_logo_01_white_1.png"
                            alt=""/>
                    </div>
                    <div class="publicationtext">
                        A PUBLICATION BY WESTERN RISE
                    </div>
                    <div class="exploremore">
                        EXPLORE MORE
                    </div>
                </div>


        <div class="topsbotbags">
            <div class="rowtopbotbag">
                <div class="elementrowtop1">
                    <div class="tops">TOPS</div>
                    <div class="purpose">FOR GETTING LOST ON PURPOSE</div>
                    <div class="shoptop"><a href="index2.html">SHOP NOW</a></div>
                </div>
                <div class="elementrowtop2">
                    <div class="tops">BOTTOMS</div>
                    <div class="purpose">MADE FOR LIGHT, NIGHTS, AND ESCAPE ROUTES</div>
                    <div class="shoptop"><a href="index2.html">SHOP NOW</a></div>
                </div>
                <div class="elementrowtop3">
                    <div class="tops">BAGS</div>
                    <div class="purpose">ESSENTIAL FOR THE LONG WAY HOME</div>
                    <div class="shoptop"><a href="index2.html">SHOP NOW</a></div>
                </div>
            </div>
        </div>


        <div class="escapework">
            <div class="escapeimg">
                <div class="escapetext">THE ESCAPE COLLECTION</div>
                <div class="otherescape">
                    CRAFTED TO SURVIVE RED-EYE FLIGHTS, JUNGLE TRAINS, ROOFTOP BEERS,
                    HANG-DRIED MORNINGS, AND QUESTIONABLE DECISIONS.
                </div>
                <div class="shopkaro">
                   <a href="index2.html"> SHOP NOW </a>
                </div>
            </div>
        </div>




        <div class="topsbotbags">
            <div class="rowtopbotbag">
                <div class="elementrowtop4">
                    <div class="tops">VENTRA™</div>
                    <div class="purpose">MOVES LIKE AIR, FEELS LIKE NOTHING</div>
                    <div class="shoptop"><a href="index2.html">SHOP NOW</a></div>
                </div>
                <div class="elementrowtop5">
                    <div class="tops">EVOLUTION</div>
                    <div class="purpose">TOUGH, TECHNICAL, TIMELESS</div>
                    <div class="shoptop"><a href="index2.html">SHOP NOW</a></div>
                </div>
                <div class="elementrowtop6">
                    <div class="tops">BREEZELINEN™</div>
                    <div class="purpose">LINEN, LEVELED UP</div>
                    <div class="shoptop"><a href="index2.html">SHOP NOW</a></div>
                </div>
            </div>
        </div>


        <div class="ytvideoimg">
            <img src="https://westernrise.com/cdn/shop/files/Mask_group_3_1.jpg?v=1753791378&width=1400" alt=""/>
        </div>




        <div class="footer">
            <div class="join">
                <div class="jointext">JOIN WESTERN RISE</div>
                <div class="joinpara">
                    ESCAPE THE ORDINARY. TRAVEL PHILOSOPHY, PACKING PUIDES, AND INSPIORATION FOR THE ROAD LESS TRAVELED.
                </div>
                <div class="emailwhole">
                    <div class="email">
                        EMAIL
                    </div>
                    <div class="rightarr">
                        
                    </div>
                </div>
                <div class="copy">
                    &copy; 2025 ALL RIGHTS RESERVED
                </div>
            </div>

            <div class="rightfoot">
                <div class="concierge">
                    <div class="head">CONCIERGE</div>
                    <div class="otherfoot">FAQ</div>
                    <div class="otherfoot">CUSTOMER SUPPORT</div>
                    <div class="otherfoot">START A RETURN</div>
                    <div class="otherfoot">PRIVACY POLICY</div>
                    <div class="otherfoot">CONTACT</div>
                </div>
                <div class="concierge">
                    <div class="head">EXPLORE</div>
                    <div class="otherfoot">ABOUT</div>
                    <div class="otherfoot">STORY</div>
                    <div class="otherfoot">JOURNAL</div>
                </div>
                <div class="concierge">
                    <div class="head">SOCIAL</div>
                    <div class="otherfoot">INSTAGRAM</div>
                    <div class="otherfoot">FACEBOOK</div>
                    <div class="otherfoot">TIKTOK</div>
                    <div class="otherfoot">YOUTUBE</div>
                </div>
                <div class="inrruppee">
                    <div class="textinr">INR ₹</div>
                    <div class="downarrow"></div>
                </div>
            </div>
        </div>
    </div>

    </>
  )
}

export default App
