/*
 * Copyright 2015 Google Inc. All rights reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License"); you may not
 * use this file except in compliance with the License. You may obtain a copy of
 * the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS, WITHOUT
 * WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the
 * License for the specific language governing permissions and limitations under
 * the License.
 */

/**
 * SantaLocation represents a single Santa destination (e.g. Sydney).
 *
 * This constructor wraps a destination response from the server with
 * additional data and functions, like references to previous and next stops
 * within the route.
 *
 * @constructor
 * @param {Object} destination Destination response from the server.
 * @param {!Array.<!SantaLocation>} array The route array.
 * @param {number} index Index of this location in the array.
 * @param {Function} fetchDetails
 */
function SantaLocation(destination, fetchDetails, array, index) {
  // populate with all of the properties from the server.
  $.extend(this, destination);

  /**
   * @private
   * @type {number}
   */
  this.lastFetchAttempt_ = 0;

  /**
   * @private
   * @type {!Array.<!Function>}
   */
  this.queuedCallbacks_ = [];

  this.fetchDetails_ = fetchDetails;

  this.array_ = array;
  this.index_ = index;

  /**
   * @type {SantaDetails}
   */
  var _D = {
    northpole: {photos: [{"url": "scenes/tracker/city-feed/photos/northpole.jpg", "attributionHtml": "Local Guide &bull; Arctic Circle"}], weather: {tempC: -24, tempF: -11}, hasWiki: true, wikipedia: {title: "Santa's Village", excerpt: "Santa's Arctic headquarters where elves load the sleigh.", url: "https://wikipedia.org"}},
    provideniya: {photos: [{"url": "scenes/tracker/city-feed/photos/provideniya.jpg", "attributionHtml": "Local Guide &bull; Provideniya Bay"}, {"url": "scenes/tracker/city-feed/photos/provideniya_2.jpg", "attributionHtml": "Local Guide &bull; Bering Strait"}, {"url": "scenes/tracker/city-feed/photos/provideniya_3.jpg", "attributionHtml": "Local Guide &bull; Chukotka Coast"}], weather: {tempC: -16, tempF: 3}, hasWiki: true, wikipedia: {title: "Provideniya", excerpt: "A scenic Arctic port town along Komsomolskaya Bay on the Bering Sea.", url: "https://wikipedia.org"}},
    auckland: {photos: [{"url": "scenes/tracker/city-feed/photos/auckland.jpg", "attributionHtml": "Local Guide &bull; Auckland Harbour"}, {"url": "scenes/tracker/city-feed/photos/auckland_2.jpg", "attributionHtml": "Local Guide &bull; Sky Tower"}, {"url": "scenes/tracker/city-feed/photos/auckland_3.jpg", "attributionHtml": "Local Guide &bull; Auckland Harbour Bridge"}], weather: {tempC: 21, tempF: 70}, hasWiki: true, wikipedia: {title: "Auckland", excerpt: "New Zealand's City of Sails, famous for its twin harbours and Sky Tower.", url: "https://wikipedia.org"}},
    sydney: {photos: [{"url": "scenes/tracker/city-feed/photos/sydney.jpg", "attributionHtml": "Local Guide &bull; Sydney Opera House"}, {"url": "scenes/tracker/city-feed/photos/sydney_2.jpg", "attributionHtml": "Local Guide &bull; Sydney Harbour Bridge"}, {"url": "scenes/tracker/city-feed/photos/sydney_3.jpg", "attributionHtml": "Local Guide &bull; Bondi Beach"}], weather: {tempC: 24, tempF: 75}, hasWiki: true, wikipedia: {title: "Sydney", excerpt: "Home to the sail-shaped Sydney Opera House and Harbour Bridge.", url: "https://wikipedia.org"}},
    tokyo: {photos: [{"url": "scenes/tracker/city-feed/photos/tokyo.jpg", "attributionHtml": "Local Guide &bull; Shinjuku Skyline"}, {"url": "scenes/tracker/city-feed/photos/tokyo_2.jpg", "attributionHtml": "Local Guide &bull; Tokyo Tower"}, {"url": "scenes/tracker/city-feed/photos/tokyo_3.jpg", "attributionHtml": "Local Guide &bull; Senso-ji Temple"}], weather: {tempC: 8, tempF: 46}, hasWiki: true, wikipedia: {title: "Tokyo", excerpt: "Japan's dazzling capital blending neon skyscrapers and historic temples.", url: "https://wikipedia.org"}},
    beijing: {photos: [{"url": "scenes/tracker/city-feed/photos/beijing.jpg", "attributionHtml": "Local Guide &bull; Great Wall near Beijing"}, {"url": "scenes/tracker/city-feed/photos/beijing_2.jpg", "attributionHtml": "Local Guide &bull; Forbidden City"}, {"url": "scenes/tracker/city-feed/photos/beijing_3.jpg", "attributionHtml": "Local Guide &bull; Temple of Heaven"}], weather: {tempC: -1, tempF: 30}, hasWiki: true, wikipedia: {title: "Beijing", excerpt: "China's historic capital, home to the Forbidden City and the Great Wall.", url: "https://wikipedia.org"}},
    mumbai: {photos: [{"url": "scenes/tracker/city-feed/photos/mumbai.jpg", "attributionHtml": "Local Guide &bull; Gateway of India"}, {"url": "scenes/tracker/city-feed/photos/mumbai_2.jpg", "attributionHtml": "Local Guide &bull; Chhatrapati Shivaji Terminus"}, {"url": "scenes/tracker/city-feed/photos/mumbai_3.jpg", "attributionHtml": "Local Guide &bull; Marine Drive"}], weather: {tempC: 27, tempF: 81}, hasWiki: true, wikipedia: {title: "Mumbai", excerpt: "India's coastal metropolis anchored by the historic Gateway of India.", url: "https://wikipedia.org"}},
    cairo: {photos: [{"url": "scenes/tracker/city-feed/photos/cairo.jpg", "attributionHtml": "Local Guide &bull; Pyramids of Giza"}, {"url": "scenes/tracker/city-feed/photos/cairo_2.jpg", "attributionHtml": "Local Guide &bull; Great Sphinx"}, {"url": "scenes/tracker/city-feed/photos/cairo_3.jpg", "attributionHtml": "Local Guide &bull; Nile River in Cairo"}], weather: {tempC: 18, tempF: 64}, hasWiki: true, wikipedia: {title: "Cairo", excerpt: "Straddling the Nile beside the ancient Pyramids of Giza.", url: "https://wikipedia.org"}},
    paris: {photos: [{"url": "scenes/tracker/city-feed/photos/paris.jpg", "attributionHtml": "Local Guide &bull; Eiffel Tower"}, {"url": "scenes/tracker/city-feed/photos/paris_2.jpg", "attributionHtml": "Local Guide &bull; Louvre Museum"}, {"url": "scenes/tracker/city-feed/photos/paris_3.jpg", "attributionHtml": "Local Guide &bull; Arc de Triomphe"}], weather: {tempC: 6, tempF: 43}, hasWiki: true, wikipedia: {title: "Paris", excerpt: "The City of Light along the Seine, home to the Eiffel Tower.", url: "https://wikipedia.org"}},
    london: {photos: [{"url": "scenes/tracker/city-feed/photos/london.jpg", "attributionHtml": "Local Guide &bull; Westminster & Big Ben"}, {"url": "scenes/tracker/city-feed/photos/london_2.jpg", "attributionHtml": "Local Guide &bull; Tower Bridge"}, {"url": "scenes/tracker/city-feed/photos/london_3.jpg", "attributionHtml": "Local Guide &bull; London Eye"}], weather: {tempC: 7, tempF: 45}, hasWiki: true, wikipedia: {title: "London", excerpt: "Historic capital on the River Thames featuring Big Ben and Tower Bridge.", url: "https://wikipedia.org"}},
    rio: {photos: [{"url": "scenes/tracker/city-feed/photos/rio.jpg", "attributionHtml": "Local Guide &bull; Christ the Redeemer"}, {"url": "scenes/tracker/city-feed/photos/rio_2.jpg", "attributionHtml": "Local Guide &bull; Sugarloaf Mountain"}, {"url": "scenes/tracker/city-feed/photos/rio_3.jpg", "attributionHtml": "Local Guide &bull; Copacabana Beach"}], weather: {tempC: 29, tempF: 84}, hasWiki: true, wikipedia: {title: "Rio de Janeiro", excerpt: "Famous for Copacabana beach and Sugarloaf Mountain.", url: "https://wikipedia.org"}},
    newyork: {photos: [{"url": "scenes/tracker/city-feed/photos/newyork.jpg", "attributionHtml": "Local Guide &bull; Manhattan Skyline"}, {"url": "scenes/tracker/city-feed/photos/newyork_2.jpg", "attributionHtml": "Local Guide &bull; Statue of Liberty"}, {"url": "scenes/tracker/city-feed/photos/newyork_3.jpg", "attributionHtml": "Local Guide &bull; Central Park"}], weather: {tempC: 2, tempF: 36}, hasWiki: true, wikipedia: {title: "New York City", excerpt: "Home to the Empire State Building, Central Park, and holiday lights.", url: "https://wikipedia.org"}},
    galveston: {photos: [{url: "scenes/tracker/city-feed/photos/northpole.jpg", attributionHtml: "Local Guide &bull; Galveston Island, TX"}], weather: {tempC: 17, tempF: 63}, hasWiki: true, wikipedia: {title: "Galveston, Texas", excerpt: "Historic Gulf Coast barrier island known for its Seawall and Pleasure Pier.", url: "https://wikipedia.org"}},
    sanfrancisco: {photos: [{url: "scenes/tracker/city-feed/photos/northpole.jpg", attributionHtml: "Local Guide &bull; Golden Gate Bridge"}], weather: {tempC: 13, tempF: 55}, hasWiki: true, wikipedia: {title: "San Francisco", excerpt: "Hilly bayfront city famous for the Golden Gate Bridge and cable cars.", url: "https://wikipedia.org"}},
    honolulu: {photos: [{url: "scenes/tracker/city-feed/photos/northpole.jpg", attributionHtml: "Local Guide &bull; Waikiki, Honolulu"}], weather: {tempC: 26, tempF: 79}, hasWiki: true, wikipedia: {title: "Honolulu", excerpt: "Capital of Hawaii on Oahu, famed for Waikiki Beach and Diamond Head.", url: "https://wikipedia.org"}}
  };
  this.details_ = _D[(destination && destination.id) || this.id] || _D["northpole"];
  this.details = this.details_;

  /**
   * @type {number|null}
   */
  this.distanceTravelled_ = null;

  /**
   * The number of presents delivered within this stop. It's 70% of the total
   * presents delivered between this stop and the next. The remaining 30% are
   * delivered while he's flying.
   *
   * @type {number}
   */
  this.presentsDeliveredInCity = Math.floor(
      (this.presentsDelivered - this.prev().presentsDelivered) *
      SantaService.prototype.PRESENTS_IN_CITY);
}

/**
 * Total distance travelled in metres.
 * @return {number}
 */
SantaLocation.prototype.getDistanceTravelled = function() {
  if (this.distanceTravelled_ !== null) {
    return this.distanceTravelled_;
  }
  if (this.index_ == 0) {
    return this.distanceTravelled_ = 0;
  }
  // Recursive, yes, but even IE6 has a call stack limit of around 1000.
  var dist = this.prev().getDistanceTravelled();
  dist += this.prev().distanceTo(this.getLocation());
  return this.distanceTravelled_ = dist;
};

/**
 * @param {function(SantaDetails)} callback
 */
SantaLocation.prototype.getDetails = function(callback) {
  if (this.details_) {
    callback(this.details_);
  }
  this.queuedCallbacks_.push(callback);
  // Only fetch once every 10 seconds.
  if (new Date() - this.lastFetchAttempt_ < 10 * 1000) {
    // Too soon, junior.
    return;
  }
  this.lastFetchAttempt_ = +new Date();

  var that = this;
  this.fetchDetails_(this.id, function(details) {
    that.details_ = details;
    for (var i = 0; i < that.queuedCallbacks_.length; i++) {
      that.queuedCallbacks_[i] && that.queuedCallbacks_[i](details);
    }
    that.queuedCallbacks_ = [];
  });
};

/**
 * @return {LatLng}
 */
SantaLocation.prototype.getLocation = function() {
  return this['location'];
};

/**
 * Returns the distance between this location and a given LatLng.
 * @param {LatLng} to
 * @return {number} in metres
 */
SantaLocation.prototype.distanceTo = function(to) {
  return Spherical.computeDistanceBetween(this.getLocation(), to);
};

/**
 * @return {!SantaLocation} Santa's previous destination, or null
 * if there is no previous destination.
 */
SantaLocation.prototype.prev = function() {
  return this.array_[this.index_ - 1] || this.array_[0];
};

/**
 * @return {!SantaLocation} Santa's next destination, or null if
 * there is no next destination.
 */
SantaLocation.prototype.next = function() {
  return this.array_[this.index_ + 1] || this.array_[this.array_.length - 1];
};

/**
 * Santa's arrival time.
 * Millis since unix epoch (suitable for use with Date constructor).
 * @type number
 */
SantaLocation.prototype.arrival;

/**
 * Santa's departure time.
 * Millis since unix epoch (suitable for use with Date constructor).
 * @type number
 */
SantaLocation.prototype.departure;

/**
 * @type {number}
 */
SantaLocation.prototype.presentsDelivered;

/**
 * @type {number}
 */
SantaLocation.prototype.population;

/**
 * @type {string}
 */
SantaLocation.prototype.city;

/**
 * @type {string}
 */
SantaLocation.prototype.region;

/**
 * @type {string}
 */
SantaLocation.prototype.id;
