import Tagify from '../node_modules/@yaireo/tagify/dist/tagify.esm.js'

const input = document.querySelector('input')
const tagify = new Tagify(input, {
  dropdown: {
    enabled: 0
  },
   whitelist: []
})

// Flag to track if initialization is complete
let isInitialized = false;

// Wait for initialization to complete
setTimeout(() => {
  isInitialized = true;
}, 100);

tagify.on('add', (e) => {
  // Only log and call FileMaker after initialization is complete
  if (isInitialized) {
    const addedTag = e.detail.data;
    console.log("Tag added:", addedTag);
    
    // Call FileMaker script with the added tag
    if (window.FileMaker && window.FileMaker.PerformScript) {
      const tagValue = addedTag?.value || addedTag;
      const build = { mode: 'addTag', tag: tagValue };
      window.FileMaker.PerformScript("Manage: Tag", JSON.stringify(build));
    }
  }
})

tagify.on('remove', (e) => {
  // Only log and call FileMaker after initialization is complete
  if (isInitialized) {
    const removedTag = e.detail.data;
    console.log("Tag removed:", removedTag);
    // Call FileMaker script with the removed tag
    if (window.FileMaker && window.FileMaker.PerformScript) {
      const tagValue = removedTag?.value || removedTag;
      const build = { mode: 'removeTag', tag: tagValue };
      window.FileMaker.PerformScript("Manage: Tag", JSON.stringify(build));
    }
  }
})

// Expose function to window for external access
window.loadTags = function(tags) {
  if (Array.isArray(tags)) {
    // Clear existing tags first
    tagify.removeAllTags();
    // Add new tags
    tagify.addTags(tags);
  } else if (typeof tags === 'string') {
    // If a single tag is passed as string
    tagify.removeAllTags();
    tagify.addTags([tags]);
  } else {
    console.error('loadTags expects an array of tags or a single tag string');
  }
}

// Also expose function to get current tags
window.getTags = function() {
  return tagify.value;
}
